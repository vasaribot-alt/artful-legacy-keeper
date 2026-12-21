import GarfLogo from "@/components/GarfLogo";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { academySignupData } from "@/lib/academyLink";

type Role = "artist" | "collector" | "registrar";

const roles: { value: Role; label: string; description: string }[] = [
  { value: "artist", label: "Artist", description: "Build your catalogue raisonné" },
  { value: "collector", label: "Collector", description: "Manage your collection" },
  { value: "registrar", label: "Registrar", description: "Help catalogue artworks" },
];

const Register = () => {
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [selectedRole, setSelectedRole] = useState<Role>("artist");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [partnerOrg, setPartnerOrg] = useState<{ slug: string; name: string } | null>(null);

  const [academy, setAcademy] = useState<{ name: string } | null>(null);
  const [shareWithAcademy, setShareWithAcademy] = useState(false);

  const orgSlug = searchParams.get("org") || "";
  const academyCode = searchParams.get("academy") || "";

  useEffect(() => {
    if (!academyCode) return;
    supabase.rpc("get_academy_public", { _code: academyCode }).then(({ data }) => {
      const row = Array.isArray(data) ? data[0] : data;
      if (row) setAcademy({ name: row.name });
    });
  }, [academyCode]);

  useEffect(() => {
    const fromUrl = searchParams.get("invite");
    if (fromUrl) setInviteCode(fromUrl.toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    if (!orgSlug) return;
    supabase.rpc("get_partner_org_public", { _slug: orgSlug }).then(({ data }) => {
      const row = Array.isArray(data) ? data[0] : data;
      if (row) setPartnerOrg({ slug: row.slug, name: row.name });
    });
  }, [orgSlug]);


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    // Validate invite code if provided (via security-definer RPC)
    if (inviteCode.trim()) {
      const { data: validation } = await supabase
        .rpc("validate_invite_code", { _code: inviteCode.trim().toUpperCase() });
      const codeData = Array.isArray(validation) ? validation[0] : validation;

      if (!codeData) {
        toast.error("Invalid invite code");
        return;
      }
      if (codeData.inactive) {
        toast.error("This invite code is no longer active");
        return;
      }
      if (codeData.already_used) {
        toast.error("This invite code has already been used");
        return;
      }
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
          role: selectedRole,
          invite_code: inviteCode.trim().toUpperCase() || undefined,
          partner_org: partnerOrg?.slug || undefined,
          ...(academy ? academySignupData(academyCode, selectedRole, shareWithAcademy) : {}),
        },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else if (data.user) {
      setRegistered(true);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="block mb-10">
          <GarfLogo className="h-16" />
        </Link>
        <h1 className="text-3xl mb-2">Create your vault</h1>
        <p className="text-sm text-muted-foreground mb-8">
          Register to start documenting and preserving art.
        </p>
        {partnerOrg && (
          <div className="border border-border rounded-sm p-3 mb-6">
            <p className="text-sm">
              You are joining through <span className="font-medium">{partnerOrg.name}</span>.
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Registration is free for life. Your organisation only sees anonymous totals, never your records.
            </p>
          </div>
        )}
        {academy && !registered && (
          <div className="border border-border rounded-sm p-3 mb-6 space-y-2">
            <p className="text-sm">
              You are registering through <span className="font-medium">{academy.name}</span>.
            </p>
            <p className="text-xs text-muted-foreground">
              Registration is free and your own choice. The academy never sees your works unless it asks and you approve.
            </p>
            {selectedRole === "artist" && (
              <div className="flex items-start gap-2.5">
                <input
                  id="shareWithAcademy"
                  type="checkbox"
                  checked={shareWithAcademy}
                  onChange={(e) => setShareWithAcademy(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-foreground"
                />
                <Label htmlFor="shareWithAcademy" className="text-xs font-normal leading-relaxed">
                  Let {academy.name} see my name on its list of registered students.
                </Label>
              </div>
            )}
          </div>
        )}
{registered ? (
          <div className="border border-border rounded-sm p-6 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-foreground" />
            <div>
              <h2 className="text-xl font-medium">Welcome to GARF</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Thank you for signing up as {selectedRole === "artist" ? "an" : "a"}{" "}
                {roles.find((r) => r.value === selectedRole)?.label}.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              You can now sign in and start using your account.
            </p>
            <Button asChild className="w-full">
              <Link to="/login">Sign in</Link>
            </Button>
            {selectedRole === "collector" && (
              <div className="border-t border-border pt-4 space-y-3">
                <p className="text-sm text-muted-foreground">
                  Please consider making a gift to GARF. All donation proceeds support preserving archives for contemporary artists.
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/donate">Support artists’ archives</Link>
                </Button>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="mt-1.5"
              />
            </div>

            {/* Role selection */}
            <div>
              <Label>I am a</Label>
              <div className="grid grid-cols-3 gap-2 mt-1.5">
                {roles.map((role) => (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => setSelectedRole(role.value)}
                    className={`p-3 rounded-sm border text-left transition-colors ${
                      selectedRole === role.value
                        ? "border-foreground bg-foreground text-background"
                        : "border-border hover:border-foreground/30"
                    }`}
                  >
                    <span className="text-sm font-medium block">{role.label}</span>
                    <span className={`text-xs ${selectedRole === role.value ? "text-background/70" : "text-muted-foreground"}`}>
                      {role.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Invite code */}
            {selectedRole === "collector" && (
              <div className="border border-border rounded-sm p-4 space-y-2">
                <h2 className="text-sm font-medium">Support contemporary artists’ archives</h2>
                <p className="text-sm text-muted-foreground">
                  As a collector, you can help preserve the stories and documentation behind contemporary art. We encourage you to make a gift to GARF: all donation proceeds support keeping archives for contemporary artists.
                </p>
                <p className="text-xs text-muted-foreground">
                  Creating your account does not take a payment, and the collector workspace is free. An annual gift of €75 is welcome and entirely voluntary.
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="inviteCode">Invite code <span className="text-muted-foreground font-normal">(optional)</span></Label>
              <Input
                id="inviteCode"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="e.g. FOUNDING-EST-A1B2"
                className="mt-1.5 uppercase tracking-wider"
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                No code yet?{" "}
                <Link to="/apply-for-invitation" className="text-foreground underline">
                  Apply for an invitation
                </Link>
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <input
                id="acceptTerms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-foreground"
              />
              <Label htmlFor="acceptTerms" className="text-xs font-normal leading-relaxed text-muted-foreground">
                I have read and accept the{" "}
                <Link to="/terms" target="_blank" className="text-foreground underline">
                  User Agreement
                </Link>
                , including that I own my records, artist accounts are free, and my data is never used commercially.
              </Label>
            </div>

            <Button type="submit" className="w-full" disabled={loading || !acceptedTerms}>
              {loading ? "Creating..." : "Create Account"}
            </Button>
          </form>
        )}
        {!registered && (
          <p className="text-sm text-muted-foreground mt-6 text-center">
            Already have an account?{" "}
            <Link to="/login" className="text-foreground underline">
              Sign in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default Register;
