import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        correo: { label: "Correo", type: "email" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.correo || !credentials?.password) return null;

        const usuario = await db.usuario.findUnique({
          where: { correo: credentials.correo as string },
          include: { rol: true, empresa: true, sucursal: true },
        });

        if (!usuario) return null;
        if (usuario.estado !== "Activo") return null;

        const valid = await bcrypt.compare(credentials.password as string, usuario.password);
        if (!valid) return null;

        return {
          id: usuario.id,
          email: usuario.correo,
          name: usuario.nombre,
          rolId: usuario.rolId,
          rolNombre: usuario.rol.nombre,
          empresaId: usuario.empresaId,
          empresaNombre: usuario.empresa?.nombreComercial ?? null,
          sucursalId: usuario.sucursalId,
          sucursalNombre: usuario.sucursal?.nombre ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.rolId = (user as any).rolId;
        token.rolNombre = (user as any).rolNombre;
        token.empresaId = (user as any).empresaId;
        token.empresaNombre = (user as any).empresaNombre;
        token.sucursalId = (user as any).sucursalId;
        token.sucursalNombre = (user as any).sucursalNombre;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as any).rolId = token.rolId;
        (session.user as any).rolNombre = token.rolNombre;
        (session.user as any).empresaId = token.empresaId;
        (session.user as any).empresaNombre = token.empresaNombre;
        (session.user as any).sucursalId = token.sucursalId;
        (session.user as any).sucursalNombre = token.sucursalNombre;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
  },
  session: {
    strategy: "jwt",
  },
});

export { handler as GET, handler as POST };
