import { useQuery } from "@tanstack/react-query";
import { getBridges } from "@/data/bridges";
import type { BridgeFeature } from "@/lib/types";

export function useBridges() {
  return useQuery<BridgeFeature[]>({
    queryKey: ["bridges"],
    queryFn: getBridges,
  });
}
