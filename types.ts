export enum UserRole {
  EMPLOYER = 'EMPLOYER',
  EMPLOYEE = 'EMPLOYEE',
  GUEST = 'GUEST'
}

export enum EmployeeHierarchy {
  MANAGER = 'Manager',
  SUPERVISOR = 'Supervisor',
  SENIOR_TECHNICIAN = 'Senior Technician',
  JUNIOR_TECHNICIAN = 'Junior Technician',
  HELPER = 'Helper'
}

export enum ServiceCategory {
  WELDING = 'Welding',
  PLUMBING = 'Plumbing',
  ELECTRICAL = 'Electrical works',
  HT_LT_LINE = 'HT and LT line works',
  MACHINERY = 'Machineary Service',
  CIVIL = 'Civil Works',
  CABLE_LAYING = 'Cable Laying',
  TRAY_LAYING = 'Tray Laying'
}

export enum RequestStatus {
  PENDING = 'Pending',
  ASSIGNED = 'Assigned',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
  REJECTED = 'Rejected'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string; // In a real app, never store plain text
  // Employee specific fields
  contactNumber?: string;
  dob?: string;
  address?: string;
  panCard?: string;
  adhaarCard?: string;
  location?: string; // South India City
  hierarchy?: EmployeeHierarchy;
  category?: ServiceCategory;
}

export interface ServiceRequest {
  id: string;
  companyName: string;
  industryName: string;
  location: string; // City
  address: string;
  pinCode: string;
  contactPerson: string;
  contactNumber: string;
  department: string;
  fullAddress: string;
  issue: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  description: string;
  assignedToId?: string; // Employee ID
  assignedToName?: string;
  createdBy: string; // User ID
  status: RequestStatus;
  priority: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

export interface City {
  name: string;
  state: string;
}
