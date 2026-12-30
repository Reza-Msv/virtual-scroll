import { useQuery } from "@tanstack/react-query";
import { fetchItems } from "./items";

export default function App() {
  const { data: items, isPending, isError } = useQuery({
    queryKey: ["items"],
    queryFn: fetchItems,
    staleTime: Infinity,
  });

  if (isPending) return <>Loading items...</>;
  if (isError) return <>Could not load items.</>;

  // TODO: Replace the count with your virtualized list using items.
  return <>{items.length} items</>;
}
