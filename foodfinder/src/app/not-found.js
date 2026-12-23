import EmptyState from "@/components/common/EmptyState";

export default function NotFound() {
  return <div className="container-page py-24"><EmptyState title="Page not found" href="/explore" action="Explore restaurants" /></div>;
}
