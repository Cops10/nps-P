import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/query-keys";
import { getDomains } from "@/lib/api/domains";

export function useDomains() {
  return useQuery({
    queryKey: queryKeys.domains.lists(),
    queryFn: () => getDomains(),
    staleTime: 15 * 60 * 1000, // 15 minutes - les domaines changent rarement
    retry: 2,
  });
}

export function useDomain(domainId: string) {
  return useQuery({
    queryKey: queryKeys.domains.detail(domainId),
    queryFn: () => getDomains().then(domains => domains.find(d => d.id === domainId)),
    staleTime: 15 * 60 * 1000,
    retry: 2,
    enabled: !!domainId,
  });
}
