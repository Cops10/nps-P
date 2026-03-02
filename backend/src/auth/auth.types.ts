/** Objet utilisateur attaché à req.user après validation JWT */
export interface JwtRequestUser {
  userId: string;
  email: string;
  role: string;
}
