import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Verify caller is admin
    const authHeader = req.headers.get("Authorization")!;
    const callerClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller } } = await callerClient.auth.getUser();
    if (!caller) return new Response(JSON.stringify({ error: "Não autenticado" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { data: callerRole } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", caller.id).single();
    if (callerRole?.role !== "admin") return new Response(JSON.stringify({ error: "Sem permissão" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { action, ...body } = await req.json();

    if (action === "create") {
      const { email, password, nome, role, salario, comissao_percentual } = body;
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nome },
      });
      if (error) throw error;

      await supabaseAdmin.from("user_roles").insert({ user_id: data.user.id, role });
      await supabaseAdmin.from("profiles").update({ 
        salario: salario || 0, 
        comissao_percentual: comissao_percentual || 0 
      }).eq("user_id", data.user.id);

      return new Response(JSON.stringify({ success: true, user_id: data.user.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "list") {
      const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
      if (error) throw error;
      const { data: roles } = await supabaseAdmin.from("user_roles").select("*");
      const { data: profiles } = await supabaseAdmin.from("profiles").select("*");

      const result = users.map((u) => ({
        id: u.id,
        email: u.email,
        nome: profiles?.find((p) => p.user_id === u.id)?.nome || u.user_metadata?.nome || "",
        role: roles?.find((r) => r.user_id === u.id)?.role || null,
        created_at: u.created_at,
      }));
      return new Response(JSON.stringify(result), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "delete") {
      const { user_id } = body;
      if (user_id === caller.id) throw new Error("Não pode excluir a si mesmo");
      
      // Nullify references in leads and deals to satisfy constraints
      await supabaseAdmin.from("leads").update({ responsavel_id: null }).eq("responsavel_id", user_id);
      await supabaseAdmin.from("deals").update({ closer_id: null }).eq("closer_id", user_id);
      
      await supabaseAdmin.from("user_roles").delete().eq("user_id", user_id);
      await supabaseAdmin.from("profiles").delete().eq("user_id", user_id);
      
      const { error } = await supabaseAdmin.auth.admin.deleteUser(user_id);
      if (error) throw error;
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "update_role") {
      const { user_id, role, salario, comissao_percentual } = body;
      if (role) await supabaseAdmin.from("user_roles").upsert({ user_id, role }, { onConflict: "user_id" });
      
      const updateData: any = {};
      if (salario !== undefined) updateData.salario = salario;
      if (comissao_percentual !== undefined) updateData.comissao_percentual = comissao_percentual;
      
      if (Object.keys(updateData).length > 0) {
        await supabaseAdmin.from("profiles").update(updateData).eq("user_id", user_id);
      }
      
      return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
