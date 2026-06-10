/** Backend response envelope returned by every Spring controller. */
export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}
