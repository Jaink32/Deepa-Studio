export type AdminEnquiry = {
  enquiryId: string;
  timestamp: string;
  name: string;
  phone: string;
  occasion: string;
  eventDate: string;
  details: string;
  photoUrl: string;
  status: string;
};

export type AdminFilters = {
  query?: string;
  entryType?: "new" | "duplicate" | "all";
  status?: string;
  occasion?: string;
  eventDate?: string;
  from?: string;
  to?: string;
};

export function filterEnquiries(records: AdminEnquiry[], filters: AdminFilters): AdminEnquiry[] {
  const query = (filters.query || "").trim().toLowerCase();
  const entryType = filters.entryType || "all";

  return records.filter((record) => {
    const isDuplicate = record.status.trim().toLowerCase() === "duplicate";
    const enquiryDay = record.timestamp.slice(0, 10);
    return (entryType === "all" || (entryType === "duplicate" ? isDuplicate : !isDuplicate)) &&
      (!query || [record.enquiryId, record.name, record.phone].some((value) => value.toLowerCase().includes(query))) &&
      (!filters.status || record.status === filters.status) &&
      (!filters.occasion || record.occasion === filters.occasion) &&
      (!filters.eventDate || record.eventDate === filters.eventDate) &&
      (!filters.from || enquiryDay >= filters.from) &&
      (!filters.to || enquiryDay <= filters.to);
  });
}
