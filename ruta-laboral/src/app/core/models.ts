export interface Session {
  user_name: string;
  active: number;
}
export interface Profile {
  firstName: string;
  lastName: string;
  education: string;
  birthDate: string;
  photo?: string;
}
export interface Experience {
  company: string;
  startYear: number;
  current: boolean;
  endYear: number | null;
  role: string;
}
export interface Certification {
  name: string;
  obtained: string;
  expires: boolean;
  expiry: string;
}
export interface LocalRecord<T> {
  id: number;
  data: T;
}
export interface Opportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  modality: string;
  description: string;
}
export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}
export interface ApiUser {
  id: string;
  name: string;
  email: string;
}
export interface ApiResult<T> {
  data: T;
  cached: boolean;
  savedAt: string;
}
