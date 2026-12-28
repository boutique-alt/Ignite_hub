export interface StateCityEntry {
  state: string;
  cities: string[];
}

export const INDIA_STATES_CITIES: StateCityEntry[] = [
  {
    state: "West Bengal",
    cities: ["Kolkata", "Howrah", "Siliguri", "Durgapur", "Asansol", "Kharagpur", "Other"],
  },
  {
    state: "Maharashtra",
    cities: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Other"],
  },
  {
    state: "Delhi NCR",
    cities: ["New Delhi", "Gurugram", "Noida", "Faridabad", "Ghaziabad", "Other"],
  },
  {
    state: "Karnataka",
    cities: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi", "Other"],
  },
  {
    state: "Gujarat",
    cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar", "Other"],
  },
  {
    state: "Tamil Nadu",
    cities: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Other"],
  },
  {
    state: "Telangana",
    cities: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Other"],
  },
  {
    state: "Uttar Pradesh",
    cities: ["Lucknow", "Kanpur", "Varanasi", "Agra", "Prayagraj", "Meerut", "Other"],
  },
  {
    state: "Rajasthan",
    cities: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Other"],
  },
  {
    state: "Madhya Pradesh",
    cities: ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Other"],
  },
  {
    state: "Kerala",
    cities: ["Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Other"],
  },
  {
    state: "Punjab",
    cities: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Other"],
  },
  {
    state: "Haryana",
    cities: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Other"],
  },
  {
    state: "Bihar",
    cities: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Other"],
  },
  {
    state: "Odisha",
    cities: ["Bhubaneswar", "Cuttack", "Rourkela", "Puri", "Other"],
  },
  {
    state: "Assam",
    cities: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Other"],
  },
  {
    state: "Andhra Pradesh",
    cities: ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Other"],
  },
  {
    state: "Jharkhand",
    cities: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Other"],
  },
  {
    state: "Chhattisgarh",
    cities: ["Raipur", "Bilaspur", "Bhilai", "Other"],
  },
  {
    state: "Uttarakhand",
    cities: ["Dehradun", "Haridwar", "Haldwani", "Other"],
  },
  {
    state: "Goa",
    cities: ["Panaji", "Margao", "Vasco da Gama", "Other"],
  },
  {
    state: "Himachal Pradesh",
    cities: ["Shimla", "Dharamshala", "Solan", "Other"],
  },
  {
    state: "Jammu & Kashmir",
    cities: ["Srinagar", "Jammu", "Other"],
  },
  {
    state: "Tripura",
    cities: ["Agartala", "Other"],
  },
];

export const BUSINESS_CATEGORIES: string[] = [
  "IT & Software Services",
  "Manufacturing & Industrial",
  "Retail & E-Commerce",
  "Real Estate & Construction",
  "Digital Marketing & Media",
  "Finance, Tax & Legal",
  "Healthcare & Pharma",
  "Education & EdTech",
  "Logistics & Supply Chain",
  "Hospitality & Food",
  "Import / Export & Trading",
  "Consulting & Freelance",
  "Other Business",
];

export function getCitiesForState(stateName: string): string[] {
  const entry = INDIA_STATES_CITIES.find(
    (item) => item.state.toLowerCase() === stateName.toLowerCase()
  );
  return entry ? entry.cities : ["Other"];
}
