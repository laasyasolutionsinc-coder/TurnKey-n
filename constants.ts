import { City, EmployeeHierarchy, ServiceCategory } from './types';

export const SOUTH_INDIAN_CITIES: City[] = [
  { name: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Coimbatore', state: 'Tamil Nadu' },
  { name: 'Madurai', state: 'Tamil Nadu' },
  { name: 'Bangalore', state: 'Karnataka' },
  { name: 'Mysore', state: 'Karnataka' },
  { name: 'Mangalore', state: 'Karnataka' },
  { name: 'Hyderabad', state: 'Telangana' },
  { name: 'Warangal', state: 'Telangana' },
  { name: 'Kochi', state: 'Kerala' },
  { name: 'Thiruvananthapuram', state: 'Kerala' },
  { name: 'Kozhikode', state: 'Kerala' },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { name: 'Vijayawada', state: 'Andhra Pradesh' },
  { name: 'Tirupati', state: 'Andhra Pradesh' },
];

export const HIERARCHY_OPTIONS = Object.values(EmployeeHierarchy);
export const CATEGORY_OPTIONS = Object.values(ServiceCategory);

// Mock Initial Data
export const MOCK_EMPLOYER_ID = 'emp_001';
