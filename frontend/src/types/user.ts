/** Backend'in döndürdüğü kullanıcı (passwordHash hiç gelmez). */
export interface User {
  _id: string;
  name: string;
  email: string;
}
