// End-to-end checks against a running server. Use a THROWAWAY database: this writes test data.
// Needs ADMIN_EMAIL / ADMIN_PASSWORD for an existing admin; BASE_URL defaults to APP_URL.
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || process.env.APP_URL || "http://localhost:3000";
const run = Date.now().toString(36);
let passed = 0;
let ip = 0;

function client() {
  let cookie = "";
  const address = `10.${Date.now() % 250}.${Math.floor(Math.random() * 250)}.${++ip}`;
  const request = async (path, { method = "GET", body, headers = {} } = {}) => {
    const isForm = body instanceof FormData;
    const res = await fetch(BASE + path, {
      method, redirect: "manual",
      headers: { "x-forwarded-for": address, ...(cookie && { cookie }), ...(body && !isForm && { "content-type": "application/json" }), ...headers },
      body: body && (isForm ? body : JSON.stringify(body)),
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const text = await res.text();
    let data = text;
    try { data = JSON.parse(text); } catch {}
    return { status: res.status, data };
  };
  return request;
}

async function check(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ok  ${name}`);
  } catch (error) {
    console.error(`FAIL  ${name}\n      ${error.message}`);
    process.exitCode = 1;
  }
}
const expect = (res, status) => assert.equal(res.status, status, `expected ${status}, got ${res.status}: ${JSON.stringify(res.data).slice(0, 200)}`);

const [guest, admin, owner, rival, alice, bob] = [1, 2, 3, 4, 5, 6].map(client);
const account = (name, role) => ({ name, role, email: `${name.toLowerCase()}-${run}@test.local`, password: "Password123!" });
const oid = (html, pattern) => html.match(pattern)?.[1];
let restaurant, restaurantId, foodId, reviewId, category, image;

await check("registration cannot create an admin", async () =>
  expect(await guest("/api/auth/register", { method: "POST", body: account("Mallory", "admin") }), 422));
await check("owners and reviewers can register", async () => {
  for (const [c, name, role] of [[owner, "Owner", "owner"], [rival, "Rival", "owner"], [alice, "Alice", "reviewer"], [bob, "Bob", "reviewer"]])
    expect(await c("/api/auth/register", { method: "POST", body: account(name, role) }), 200);
});
await check("admin can log in", async () =>
  expect(await admin("/api/auth/login", { method: "POST", body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, role: "owner" } }), 200));
await check("login rejects the wrong role and wrong password", async () => {
  const { email, password } = account("Alice", "reviewer");
  expect(await guest("/api/auth/login", { method: "POST", body: { email, password, role: "owner" } }), 403);
  expect(await guest("/api/auth/login", { method: "POST", body: { email, password: "nope", role: "reviewer" } }), 401);
});
await check("repeated failed logins are rate limited", async () => {
  let last;
  for (let i = 0; i < 9; i++) last = await guest("/api/auth/login", { method: "POST", body: { email: `brute-${run}@test.local`, password: "x", role: "reviewer" } });
  expect(last, 429);
});

await check("uploads accept real images and reject disguised files", async () => {
  const send = (bytes) => { const form = new FormData(); form.append("file", new Blob([bytes], { type: "image/png" }), "a.png"); return owner("/api/uploads", { method: "POST", body: form }); };
  expect(await send(Buffer.from("<script>alert(1)</script>")), 415);
  const ok = await send(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64"));
  expect(ok, 200);
  image = ok.data.url;
  expect(await guest(image), 200);
});

const listing = () => ({
  name: `Test Kitchen ${run}`, description: "A place created by the automated test suite.", categories: [category],
  address: "12 Road 5", city: "Dhaka", area: "Dhanmondi", latitude: 23.7461, longitude: 90.3742, phone: "+8801700000000",
  email: "kitchen@test.local", openingTime: "00:00", closingTime: "00:00", closedDay: -1, priceRange: 2, coverImage: image,
});

await check("owner submits a listing that stays private while pending", async () => {
  const page = await owner("/owner/restaurants/new");
  category = oid(page.data, /\\"value\\":\\"([a-f0-9]{24})\\",\\"label\\":\\"Burger/);
  assert.ok(category, "category id not found on form page");
  expect(await owner("/api/restaurants", { method: "POST", body: { ...listing(), coverImage: "https://evil.example/x.png" } }), 422);
  expect(await owner("/api/restaurants", { method: "POST", body: { ...listing(), status: "approved", avgRating: 5 } }), 200);
  const mine = await owner("/owner/restaurants");
  restaurantId = oid(mine.data, /\/owner\/restaurants\/([a-f0-9]{24})\/edit/);
  restaurant = oid(mine.data, /href="\/restaurants\/(test-kitchen[^"]+)"/);
  assert.equal((await guest(`/api/restaurants?q=${run}`)).data.total, 0);
});
await check("only an admin can approve", async () => {
  expect(await owner(`/api/admin/restaurants/${restaurantId}`, { method: "PUT", body: { action: "approve" } }), 403);
  expect(await admin(`/api/admin/restaurants/${restaurantId}`, { method: "PUT", body: { action: "approve" } }), 200);
  const found = (await guest(`/api/restaurants?q=${run}`)).data;
  assert.equal(found.total, 1);
  assert.equal(found.items[0].avgRating, 0);
});
await check("another owner cannot touch the listing or menu", async () => {
  expect(await rival(`/api/restaurants/${restaurantId}`, { method: "PUT", body: listing() }), 404);
  expect(await rival(`/api/restaurants/${restaurantId}`, { method: "DELETE" }), 404);
  expect(await rival(`/api/restaurants/${restaurantId}/qr`), 404);
  expect(await rival("/api/foods", { method: "POST", body: { restaurant: restaurantId, category, name: "Intruder", price: 1 } }), 404);
});
await check("owner adds food; search, filters and sorting find it", async () => {
  expect(await owner("/api/foods", { method: "POST", body: { restaurant: restaurantId, category, name: `Zinger${run}`, price: 250 } }), 200);
  foodId = oid((await owner(`/owner/restaurants/${restaurantId}/menu`)).data, /\\"_id\\":\\"([a-f0-9]{24})\\",\\"restaurant/);
  assert.ok(foodId);
  const total = async (query) => (await guest(`/api/restaurants?q=${run}&${query}`)).data.total;
  assert.equal((await guest(`/api/restaurants?q=Zinger${run}`)).data.total, 1);
  assert.equal(await total("category=burger&price=2&open=open&location=dhanm&city=dhaka&sort=popular"), 1);
  assert.equal(await total("price=1"), 0);
  assert.equal(await total("open=closed"), 0);
  assert.equal(await total("lat=23.746&lng=90.374&sort=nearest"), 1);
  assert.equal(await total("lat=22.35&lng=91.78"), 0);
});

const review = () => ({ restaurant: restaurantId, rating: 4, title: "Good food", body: "Tasty and quick service overall.", images: [image], foodsOrdered: [foodId], foodRatings: [{ food: foodId, rating: 5 }] });
const stats = async () => (await guest(`/api/restaurants?q=${run}`)).data.items[0];

await check("reviewer writes one review; ratings are computed", async () => {
  expect(await guest("/api/reviews", { method: "POST", body: review() }), 401);
  expect(await owner("/api/reviews", { method: "POST", body: review() }), 403);
  expect(await alice("/api/reviews", { method: "POST", body: { ...review(), verified: true } }), 200);
  expect(await alice("/api/reviews", { method: "POST", body: review() }), 409);
  const s = await stats();
  assert.deepEqual([s.avgRating, s.reviewCount, s.ratingCounts], [4, 1, [0, 0, 0, 1, 0]]);
  const page = (await alice(`/restaurants/${restaurant}`)).data;
  reviewId = oid(page, /\\"_id\\":\\"([a-f0-9]{24})\\",\\"restaurant\\":\\"[a-f0-9]{24}\\",\\"user/);
  assert.ok(reviewId, "review id not found");
  assert.ok(!page.includes("Verified visit</span>"), "client must not be able to set verified");
});
await check("owners and other users cannot edit or delete the review", async () => {
  for (const c of [owner, admin]) expect(await c(`/api/reviews/${reviewId}`, { method: "DELETE" }), 403);
  expect(await bob(`/api/reviews/${reviewId}`, { method: "PUT", body: review() }), 404);
});
await check("only the listing owner can reply, and can edit the reply", async () => {
  expect(await rival(`/api/reviews/${reviewId}/reply`, { method: "PUT", body: { text: "Hijack" } }), 404);
  expect(await owner(`/api/reviews/${reviewId}/reply`, { method: "PUT", body: { text: "Thank you!" } }), 200);
  expect(await owner(`/api/reviews/${reviewId}/reply`, { method: "PUT", body: { text: "Thank you so much!" } }), 200);
  assert.ok((await guest(`/restaurants/${restaurant}`)).data.includes("Thank you so much!"));
});
await check("reactions toggle and cannot be self-applied", async () => {
  expect(await alice(`/api/reviews/${reviewId}/reaction`, { method: "POST", body: { type: "like" } }), 403);
  const react = () => bob(`/api/reviews/${reviewId}/reaction`, { method: "POST", body: { type: "helpful" } });
  assert.deepEqual((await react()).data, { active: true, count: 1 });
  assert.deepEqual((await react()).data, { active: false, count: 0 });
  assert.deepEqual((await react()).data, { active: true, count: 1 });
  assert.ok((await alice("/reviewer/notifications")).data.includes("found your review helpful"));
});
await check("wishlist is private and toggles", async () => {
  assert.equal((await bob("/api/wishlist", { method: "POST", body: { restaurant: restaurantId } })).data.saved, true);
  assert.equal((await bob("/api/wishlist")).data.items.length, 1);
  assert.equal((await alice("/api/wishlist")).data.items.length, 0);
  expect(await guest("/api/wishlist"), 401);
});
await check("verified visit needs a live code and proximity, once per day", async () => {
  const qr = (await owner(`/api/restaurants/${restaurantId}/qr`)).data;
  const token = new URL(qr.url).searchParams.get("token");
  const here = { token, latitude: 23.7461, longitude: 90.3742 };
  expect(await bob("/api/check-in", { method: "POST", body: { ...here, token: "forged" } }), 410);
  expect(await bob("/api/check-in", { method: "POST", body: { ...here, latitude: 23.9 } }), 403);
  expect(await bob("/api/check-in", { method: "POST", body: here }), 200);
  expect(await bob("/api/check-in", { method: "POST", body: here }), 409);
  expect(await bob("/api/reviews", { method: "POST", body: { ...review(), rating: 2 } }), 200);
  const verified = (await guest(`/restaurants/${restaurant}?verified=yes`)).data;
  assert.equal(verified.match(/<article/g)?.length, 1);
  assert.ok(/Verified visit<\/span>/.test(verified));
  assert.equal((await stats()).avgRating, 3);
});
await check("a new verified visit permits another review", async () => {
  const token = new URL((await owner(`/api/restaurants/${restaurantId}/qr`)).data.url).searchParams.get("token");
  expect(await alice("/api/check-in", { method: "POST", body: { token, latitude: 23.7461, longitude: 90.3742 } }), 200);
  expect(await alice("/api/reviews", { method: "POST", body: { ...review(), rating: 5 } }), 200);
  expect(await alice("/api/reviews", { method: "POST", body: review() }), 409);
  assert.equal((await stats()).reviewCount, 3);
});
await check("reports are moderated and removal updates ratings", async () => {
  const report = { review: reviewId, reason: "Spam" };
  expect(await bob("/api/reports", { method: "POST", body: report }), 200);
  expect(await bob("/api/reports", { method: "POST", body: report }), 409);
  const reportId = oid((await admin("/admin/reports")).data, /\/api\/admin\/reports\/([a-f0-9]{24})/);
  expect(await bob(`/api/admin/reports/${reportId}`, { method: "PUT", body: { action: "uphold" } }), 403);
  expect(await admin(`/api/admin/reports/${reportId}`, { method: "PUT", body: { action: "uphold" } }), 200);
  assert.equal((await stats()).reviewCount, 2);
  expect(await alice(`/api/reviews/${reviewId}`, { method: "DELETE" }), 403);
});
await check("reviewed listings and rated dishes cannot be deleted by owners", async () => {
  expect(await owner(`/api/restaurants/${restaurantId}`, { method: "DELETE" }), 409);
  expect(await owner(`/api/foods/${foodId}`, { method: "DELETE" }), 409);
});
await check("cross-origin writes are blocked", async () =>
  expect(await bob("/api/wishlist", { method: "POST", body: { restaurant: restaurantId }, headers: { origin: "https://evil.example" } }), 403));
await check("every page renders for its audience", async () => {
  const pages = [
    [guest, ["/", "/explore", `/explore?q=${run}&sort=price_desc`, `/restaurants/${restaurant}`, "/categories", "/categories/burger", "/top-rated-foods", "/trending", "/recently-added", "/login", "/register", "/about", "/contact", "/check-in"]],
    [alice, ["/", "/reviewer/profile", "/reviewer/reviews", "/reviewer/wishlist", "/reviewer/notifications", "/reviewer/edit-profile"]],
    [owner, ["/owner/dashboard", "/owner/restaurants", "/owner/restaurants/new", `/owner/restaurants/${restaurantId}/edit`, `/owner/restaurants/${restaurantId}/menu`, "/owner/menu", "/owner/reviews", "/owner/analytics", "/owner/notifications", "/owner/profile"]],
    [admin, ["/admin/dashboard", "/admin/users", "/admin/owners", "/admin/restaurants", "/admin/approvals", "/admin/reviews", "/admin/reports", "/admin/categories", "/admin/settings"]],
  ];
  const bad = [];
  for (const [c, paths] of pages) for (const path of paths) {
    const res = await c(path);
    if (res.status !== 200 || String(res.data).includes('data-next-error-message')) bad.push(`${path}:${res.status}`);
  }
  assert.deepEqual(bad, []);
});
await check("public reviewer profile renders; junk query values are harmless", async () => {
  const page = (await guest(`/restaurants/${restaurant}?sort=constructor`));
  expect(page, 200);
  expect(await guest(`/reviewers/${oid(page.data, /href="\/reviewers\/([a-f0-9]{24})"/)}`), 200);
  expect(await guest("/api/restaurants?sort=__proto__"), 200);
});
await check("private areas redirect the wrong audience", async () => {
  for (const [c, path] of [[guest, "/admin/dashboard"], [alice, "/admin/users"], [alice, "/owner/dashboard"], [owner, "/reviewer/wishlist"]]) expect(await c(path), 307);
});
await check("another owner's analytics never include this listing", async () =>
  assert.ok(!(await rival(`/owner/analytics?restaurant=${restaurantId}`)).data.includes(`Test Kitchen ${run}`)));
await check("suspended accounts lose access immediately", async () => {
  const users = (await admin(`/admin/users?q=bob-${run}`)).data;
  const bobId = oid(users, /\/api\/admin\/users\/([a-f0-9]{24})/);
  expect(await admin(`/api/admin/users/${bobId}`, { method: "PUT", body: { action: "suspend" } }), 200);
  expect(await bob("/api/wishlist"), 401);
});
await check("contact, category and settings management work", async () => {
  expect(await guest("/api/contact", { method: "POST", body: { name: "Vis", email: "v@test.local", message: "Hello there, team." } }), 200);
  expect(await admin("/api/admin/categories", { method: "POST", body: { name: `Vegan ${run}` } }), 200);
  expect(await admin("/api/admin/categories", { method: "POST", body: { name: `Vegan ${run}` } }), 409);
  expect(await admin("/api/admin/settings", { method: "PUT", body: { registrationOpen: true, checkInRadius: 150, contactEmail: "" } }), 200);
});
console.log(`\n${passed} checks passed${process.exitCode ? ", some FAILED" : ""}`);
