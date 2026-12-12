import type { Adapter, AdapterAccount, AdapterUser } from "next-auth/adapters";
import { getSupabase } from "@/lib/supabase";

function toAdapterUser(row: any): AdapterUser {
  return {
    id: row.id,
    name: row.name ?? null,
    email: row.email ?? "",
    emailVerified: row.emailVerified ? new Date(row.emailVerified) : null,
    image: row.image ?? null,
  };
}

export function SupabaseAdapter(): Adapter {
  return {
    async createUser(user) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("users")
        .insert({
          name: user.name ?? null,
          email: user.email,
          emailVerified: user.emailVerified
            ? user.emailVerified.toISOString()
            : null,
          image: user.image ?? null,
        })
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return toAdapterUser(data);
    },

    async getUser(id) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw new Error(error.message);
      return data ? toAdapterUser(data) : null;
    },

    async getUserByEmail(email) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .maybeSingle();

      if (error) throw new Error(error.message);
      return data ? toAdapterUser(data) : null;
    },

    async getUserByAccount({ providerAccountId, provider }) {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from("accounts")
        .select("user:users(*)")
        .eq("provider", provider)
        .eq("providerAccountId", providerAccountId)
        .maybeSingle();

      if (error) throw new Error(error.message);
      const userRow = (data as any)?.user;
      return userRow ? toAdapterUser(userRow) : null;
    },

    async updateUser(user) {
      const supabase = getSupabase();
      const updates: Record<string, any> = {
        updatedAt: new Date().toISOString(),
      };
      if (user.name !== undefined) updates.name = user.name;
      if (user.email !== undefined) updates.email = user.email;
      if (user.image !== undefined) updates.image = user.image;
      if (user.emailVerified !== undefined) {
        updates.emailVerified = user.emailVerified
          ? user.emailVerified.toISOString()
          : null;
      }

      const { data, error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", user.id)
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      return toAdapterUser(data);
    },

    async deleteUser(userId) {
      const supabase = getSupabase();
      const { error } = await supabase.from("users").delete().eq("id", userId);
      if (error) throw new Error(error.message);
    },

    async linkAccount(account: AdapterAccount) {
      const supabase = getSupabase();
      const { error } = await supabase.from("accounts").insert({
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token ?? null,
        access_token: account.access_token ?? null,
        expires_at: account.expires_at ?? null,
        token_type: account.token_type ?? null,
        scope: account.scope ?? null,
        id_token: account.id_token ?? null,
        session_state: account.session_state ?? null,
      });

      if (error) throw new Error(error.message);
      return account;
    },

    async unlinkAccount({ providerAccountId, provider }) {
      const supabase = getSupabase();
      const { error } = await supabase
        .from("accounts")
        .delete()
        .eq("provider", provider)
        .eq("providerAccountId", providerAccountId);

      if (error) throw new Error(error.message);
    },

    async createSession(session) {
      return session;
    },

    async getSessionAndUser() {
      return null;
    },

    async updateSession(session) {
      return session as any;
    },

    async deleteSession() {
      return;
    },

    async createVerificationToken(token) {
      return token;
    },

    async useVerificationToken() {
      return null;
    },
  };
}
