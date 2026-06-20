'use client';

import { useState } from 'react';
import {
  Settings, Users, Tag, Shield, ShieldOff,
  Plus, Trash2, Loader2, X, Palette, Key
} from 'lucide-react';
import { useAdmins, useToggleAdminActive, useTags, useCreateTag, useDeleteTag, useBranches, useCreateAdmin, useUpdateAdminPassword } from '@/lib/hooks/use-admin';
import type { UserRole } from '@/types/database';
import { useAuth } from '@/lib/hooks/use-auth';
import { toast } from 'sonner';

type Tab = 'admins' | 'tags';

const TAG_COLORS = [
  '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6',
  '#ef4444', '#06b6d4', '#f97316', '#84cc16', '#6366f1',
];

export default function SettingsPage() {
  const { isSuperAdmin } = useAuth();
  const [tab, setTab] = useState<Tab>('admins');

  if (!isSuperAdmin) {
    return (
      <div className="text-center py-12">
        <Shield className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
        <p className="text-muted-foreground font-medium">Akses Terbatas</p>
        <p className="text-xs text-muted-foreground mt-1">Halaman ini hanya untuk Super Admin</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Kelola admin, tags, dan konfigurasi</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted/50 rounded-xl w-fit">
        <button
          onClick={() => setTab('admins')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === 'admins'
              ? 'gradient-primary text-white shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Users className="w-4 h-4" />
          Admin
        </button>
        <button
          onClick={() => setTab('tags')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === 'tags'
              ? 'gradient-primary text-white shadow-md'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Tag className="w-4 h-4" />
          Tags
        </button>
      </div>

      {tab === 'admins' && <AdminsTab />}
      {tab === 'tags' && <TagsTab />}
    </div>
  );
}

function AdminsTab() {
  const { data: admins, isLoading } = useAdmins();
  const toggleActive = useToggleAdminActive();
  const updatePassword = useUpdateAdminPassword();
  const { data: branches } = useBranches();
  const createAdmin = useCreateAdmin();
  const [showForm, setShowForm] = useState(false);
  const [resetPasswordAdmin, setResetPasswordAdmin] = useState<{ id: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newAdmin, setNewAdmin] = useState<{
    full_name: string;
    email: string;
    role: UserRole;
    branch_id: string;
  }>({
    full_name: '',
    email: '',
    role: 'admin',
    branch_id: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await createAdmin.mutateAsync(newAdmin);
      toast.success(`Admin ${newAdmin.full_name} berhasil dibuat!`, {
        description: `Password default: ${result.password}`,
        duration: 10000,
      });
      setNewAdmin({ full_name: '', email: '', role: 'admin', branch_id: '' });
      setShowForm(false);
    } catch (error) {
      toast.error('Gagal membuat admin', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  const handleToggle = async (id: string, currentActive: boolean, name: string) => {
    try {
      await toggleActive.mutateAsync({ id, isActive: !currentActive });
      toast.success(`${name} ${!currentActive ? 'diaktifkan' : 'dinonaktifkan'}`);
    } catch {
      toast.error('Gagal mengubah status admin');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordAdmin) return;
    try {
      const result = await updatePassword.mutateAsync({ 
        userId: resetPasswordAdmin.id, 
        newPassword: newPassword || undefined 
      });
      toast.success(`Password ${resetPasswordAdmin.name} berhasil diubah!`, {
        description: `Password baru: ${result.password}`,
        duration: 10000,
      });
      setResetPasswordAdmin(null);
      setNewPassword('');
    } catch (error) {
      toast.error('Gagal mengubah password', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add Admin Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Tambah Admin
        </button>
      </div>

      {/* Add Admin Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreate} className="glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Tambah Admin Baru</h3>
              <button type="button" onClick={() => setShowForm(false)} className="p-2 rounded-lg hover:bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  value={newAdmin.full_name}
                  onChange={(e) => setNewAdmin({ ...newAdmin, full_name: e.target.value })}
                  placeholder="Misal: Budi Santoso"
                  required
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Email</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                  placeholder="admin@komukuna.com"
                  required
                  className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Role</label>
                  <select
                    value={newAdmin.role}
                    onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value as UserRole })}
                    className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
                  >
                    <option value="admin">Admin Cabang</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                
                {newAdmin.role === 'admin' && (
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Cabang</label>
                    <select
                      value={newAdmin.branch_id}
                      onChange={(e) => setNewAdmin({ ...newAdmin, branch_id: e.target.value })}
                      required={newAdmin.role === 'admin'}
                      className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
                    >
                      <option value="">Pilih Cabang...</option>
                      {branches?.map((b) => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={createAdmin.isPending}
                className="flex-1 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {createAdmin.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buat Akun'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetPasswordAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleResetPassword} className="glass-card rounded-2xl p-6 w-full max-w-md animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Ubah Password</h3>
              <button type="button" onClick={() => setResetPasswordAdmin(null)} className="p-2 rounded-lg hover:bg-muted">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ubah password untuk <span className="font-semibold text-foreground">{resetPasswordAdmin.name}</span>.
                Kosongkan form jika ingin di-generate otomatis.
              </p>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">Password Baru (Opsional)</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus pr-10"
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showNewPassword ? 'Sembunyikan' : 'Lihat'}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => setResetPasswordAdmin(null)}
                className="flex-1 py-2.5 border border-border rounded-xl text-sm font-medium hover:bg-muted transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={updatePassword.isPending}
                className="flex-1 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {updatePassword.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-500" />
            Daftar Admin ({admins?.length || 0})
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Daftar seluruh admin dan super admin Komukuna Connect
          </p>
        </div>

      <div className="divide-y divide-border/50">
        {admins && admins.length > 0 ? (
          admins.map((admin) => (
            <div key={admin.id} className="flex items-center gap-4 p-4 hover:bg-muted/20 transition-colors">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 ${
                admin.is_active ? 'gradient-primary' : 'bg-muted text-muted-foreground'
              }`}>
                {admin.full_name.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{admin.full_name}</p>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                    admin.role === 'super_admin'
                      ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                      : 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                  }`}>
                    {admin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                  </span>
                  {!admin.is_active && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                      Nonaktif
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                  <span>{admin.email}</span>
                  {admin.branch && <span>• {admin.branch.name}</span>}
                </div>
              </div>

              <button
                onClick={() => handleToggle(admin.id, admin.is_active, admin.full_name)}
                disabled={toggleActive.isPending || admin.role === 'super_admin'}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                  admin.is_active
                    ? 'text-red-500 hover:bg-red-500/10'
                    : 'text-emerald-500 hover:bg-emerald-500/10'
                }`}
                title={admin.role === 'super_admin' ? 'Super Admin tidak bisa dinonaktifkan' : ''}
              >
                {admin.is_active ? (
                  <>
                    <ShieldOff className="w-3.5 h-3.5" />
                    Nonaktifkan
                  </>
                ) : (
                  <>
                    <Shield className="w-3.5 h-3.5" />
                    Aktifkan
                  </>
                )}
              </button>
              <button
                onClick={() => setResetPasswordAdmin({ id: admin.id, name: admin.full_name })}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-purple-500 hover:bg-purple-500/10 transition-colors"
                title="Ubah Password"
              >
                <Key className="w-3.5 h-3.5" />
                Ubah Password
              </button>
            </div>
          ))
        ) : (
          <div className="p-8 text-center">
            <Users className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">Belum ada admin</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

function TagsTab() {
  const { branch } = useAuth();
  const { data: tags, isLoading } = useTags();
  const createTag = useCreateTag();
  const deleteTag = useDeleteTag();
  const { data: branches } = useBranches();
  const [showForm, setShowForm] = useState(false);
  const [newTag, setNewTag] = useState({ name: '', color: TAG_COLORS[0], branch_id: '' });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTag.mutateAsync({
        name: newTag.name,
        color: newTag.color,
        branch_id: newTag.branch_id || undefined,
      });
      toast.success(`Tag "${newTag.name}" dibuat!`);
      setNewTag({ name: '', color: TAG_COLORS[0], branch_id: '' });
      setShowForm(false);
    } catch (error) {
      toast.error('Gagal membuat tag', {
        description: error instanceof Error ? error.message : 'Tag mungkin sudah ada',
      });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteTag.mutateAsync(id);
      toast.success(`Tag "${name}" dihapus`);
    } catch {
      toast.error('Gagal menghapus tag');
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Tag Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2.5 gradient-primary rounded-xl text-sm font-medium text-white shadow-lg shadow-purple-500/20 hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Tambah Tag
        </button>
      </div>

      {/* Add Tag Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="glass-card rounded-2xl p-5 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Tag Baru</h3>
            <button type="button" onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-muted">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={newTag.name}
              onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
              placeholder="Nama tag"
              required
              className="px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus"
            />
            <select
              value={newTag.branch_id}
              onChange={(e) => setNewTag({ ...newTag, branch_id: e.target.value })}
              className="px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm input-focus appearance-none"
            >
              <option value="">Semua Cabang</option>
              {branches?.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 flex-1">
                {TAG_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setNewTag({ ...newTag, color })}
                    className={`w-6 h-6 rounded-full transition-all ${
                      newTag.color === color ? 'ring-2 ring-offset-2 ring-purple-500 scale-110' : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <button
                type="submit"
                disabled={createTag.isPending || !newTag.name}
                className="px-4 py-2.5 gradient-primary rounded-xl text-white text-sm font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {createTag.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
                Tambah
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Tag list */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Tag className="w-4 h-4 text-purple-500" />
            Daftar Tag ({tags?.length || 0})
          </h3>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : tags && tags.length > 0 ? (
          <div className="divide-y divide-border/50">
            {tags.map((tag) => (
              <div key={tag.id} className="flex items-center justify-between p-3 px-4 hover:bg-muted/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full shrink-0"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span
                    className="px-2.5 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: `${tag.color}15`,
                      color: tag.color,
                      border: `1px solid ${tag.color}30`,
                    }}
                  >
                    {tag.name}
                  </span>
                  {tag.branch_id && (
                    <span className="text-[11px] text-muted-foreground">
                      (cabang tertentu)
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(tag.id, tag.name)}
                  disabled={deleteTag.isPending}
                  className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <Tag className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">Belum ada tag</p>
          </div>
        )}
      </div>
    </div>
  );
}
