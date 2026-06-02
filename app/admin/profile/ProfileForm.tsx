"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/context/UserContext";
import { User } from "@supabase/supabase-js";
import {
  Camera,
  Save,
  Lock,
  User as UserIcon,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  [key: string]: unknown;
}

interface Props {
  user: User;
  profile: Profile | null;
}

export default function ProfileForm({ user, profile }: Props) {
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setUserName, setAvatarUrl: setContextAvatar } = useUser();

  // Profile state
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    profile?.avatar_url ?? null
  );
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password state
  const [, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Avatar change handler
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileError("File harus berupa gambar.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfileError("Ukuran foto maksimal 2MB.");
      return;
    }
    setProfileError(null);
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Upload avatar to Supabase Storage
  const uploadAvatar = async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop();
    const filePath = `avatars/${user.id}.${ext}`;
    const { error } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });
    if (error) throw new Error(`Upload gagal: ${error.message}`);
    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
    return data.publicUrl;
  };

  // Save profile (name + avatar)
  const handleSaveProfile = async () => {
    setProfileLoading(true);
    setProfileError(null);
    setProfileSuccess(false);

    let finalAvatarUrl = avatarUrl;

    if (avatarFile) {
      try {
        finalAvatarUrl = await uploadAvatar(avatarFile);
        setAvatarUrl(finalAvatarUrl);
        setAvatarFile(null);
      } catch (err: unknown) {
        setProfileError(
          err instanceof Error ? err.message : "Upload avatar gagal."
        );
        setProfileLoading(false);
        return;
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName, avatar_url: finalAvatarUrl })
      .eq("id", user.id);

    if (error) {
      setProfileError(error.message);
    } else {
      // Update context agar Sidebar langsung berubah
      setUserName(fullName);
      setContextAvatar(finalAvatarUrl);

      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    }
    setProfileLoading(false);
  };

  // Change password
  const handleChangePassword = async () => {
    setPasswordError(null);
    setPasswordSuccess(false);

    if (!newPassword || !confirmPassword) {
      setPasswordError("Semua field password harus diisi.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Password baru minimal 6 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Konfirmasi password tidak cocok.");
      return;
    }

    setPasswordLoading(true);

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      setPasswordError(error.message);
    } else {
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
    setPasswordLoading(false);
  };

  const initials = fullName
    ? fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.[0].toUpperCase() ?? "A";

  return (
    <div className="p-8 max-w-2xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-white">Profile</h1>
        <p className="text-surface-200/50 text-sm mt-0.5">
          Kelola informasi akun admin kamu
        </p>
      </div>

      {/* Avatar + Name + Email */}
      <div className="card space-y-6 mb-6">
        <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3">
          Informasi Akun
        </p>

        {/* Avatar */}
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/10 bg-surface-800 flex items-center justify-center">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold text-surface-200/50">
                  {initials}
                </span>
              )}
            </div>
            {/* Overlay */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              <Camera className="w-5 h-5 text-white" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="sr-only"
            />
          </div>
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary text-xs py-1.5 px-3 mb-1"
            >
              <Camera className="w-3 h-3" />
              Ganti Foto
            </button>
            <p className="text-xs text-surface-200/30">
              JPG, PNG, WebP — maks. 2MB
            </p>
          </div>
        </div>

        {/* Full Name */}
        <div>
          <label className="label flex items-center gap-1.5">
            <UserIcon className="w-3 h-3" /> Nama Lengkap
          </label>
          <input
            type="text"
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nama lengkap kamu"
          />
        </div>

        {/* Email (read-only) */}
        <div>
          <label className="label flex items-center gap-1.5">
            <Mail className="w-3 h-3" /> Email
          </label>
          <input
            type="email"
            className="input opacity-50 cursor-not-allowed"
            value={user.email ?? ""}
            readOnly
          />
          <p className="text-xs text-surface-200/30 mt-1.5">
            Email tidak dapat diubah.
          </p>
        </div>

        {/* Error / Success */}
        {profileError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm">
            {profileError}
          </div>
        )}
        {profileSuccess && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-green-400 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Profile berhasil disimpan!
          </div>
        )}

        <button
          type="button"
          onClick={handleSaveProfile}
          disabled={profileLoading}
          className="btn-primary"
        >
          {profileLoading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Simpan Profile
        </button>
      </div>

      {/* Change Password */}
      <div className="card space-y-5">
        <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider border-b border-white/5 pb-3 flex items-center gap-2">
          <Lock className="w-3 h-3" /> Ganti Password
        </p>

        {/* New Password */}
        <div>
          <label className="label">Password Baru</label>
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              className="input pr-10"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
            />
            <button
              type="button"
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-200/40 hover:text-surface-200/70 transition-colors"
            >
              {showNew ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="label">Konfirmasi Password Baru</label>
          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              className="input pr-10"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-200/40 hover:text-surface-200/70 transition-colors"
            >
              {showConfirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {confirmPassword && (
            <p
              className={`text-xs mt-1.5 ${
                newPassword === confirmPassword
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {newPassword === confirmPassword
                ? "✓ Password cocok"
                : "✗ Password tidak cocok"}
            </p>
          )}
        </div>

        {/* Error / Success */}
        {passwordError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-400 text-sm">
            {passwordError}
          </div>
        )}
        {passwordSuccess && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-green-400 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Password berhasil diubah!
          </div>
        )}

        <button
          type="button"
          onClick={handleChangePassword}
          disabled={passwordLoading}
          className="btn-primary"
        >
          {passwordLoading ? (
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          Ubah Password
        </button>
      </div>
    </div>
  );
}