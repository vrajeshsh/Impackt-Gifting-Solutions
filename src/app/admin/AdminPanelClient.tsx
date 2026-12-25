'use client';

import { useState, useEffect } from 'react';
import { supabaseBrowser } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import {
  Package, Users, LogOut, Menu, X, LayoutDashboard, Search, Plus, Edit, Trash2, Upload,
  X as XIcon, Plus as PlusIcon, UserCheck, UserX, Shield, Sliders
} from 'lucide-react';
import { useToast } from '@/components/ui/Toast';
import DeleteModal from '@/components/ui/DeleteModal';

interface Product {
  id: string; name: string; slug: string | null; sku: string | null; description: string | null;
  price: number; inr_price: number | null; original_price: number | null; discount: number | null;
  discount_price: number | null; category: string | null; category_slug: string | null;
  subcategory: string | null; tags: string[] | null; occasions: string[] | null;
  images: string[] | null; hover_image: string | null; personalizable: boolean;
  material: string | null; dimensions: string | null; availability: string | null;
  featured: boolean; bestseller: boolean; new_arrival: boolean; corporate_favorite: boolean;
  stock: number; active: boolean; created_at: string;
}

interface Category { id: string; name: string; slug: string; description: string | null; image: string | null; created_at: string; }
interface ProfileWithRole { id: string; full_name: string | null; email: string; phone_number: string | null; role: 'customer' | 'admin'; created_at: string; }
type Tab = 'dashboard' | 'products' | 'users';

const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='800' viewBox='0 0 800 800'%3E%3Crect width='800' height='800' fill='%23E8E2D6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='24' fill='%236B6B6B'%3ENo Image%3C/text%3E%3C/svg%3E";

export default function AdminPanelClient({ user, profile }: { user: { id: string; email?: string }; profile: ProfileWithRole }) {
  // ==================== HOOKS FIRST ====================
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productSearch, setProductSearch] = useState('');
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '', slug: '', sku: '', description: '', price: 0, inr_price: 0, original_price: 0,
    discount: 0, discount_price: 0, category: '', category_slug: '', subcategory: '', tags: '', occasions: '',
    personalizable: false, material: '', dimensions: '', availability: 'in_stock',
    featured: false, bestseller: false, new_arrival: false, corporate_favorite: false, stock: 0, active: true,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySlug, setNewCategorySlug] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);
  const [productImages, setProductImages] = useState<File[]>([]);
  const [hoverImage, setHoverImage] = useState<File | null>(null);
  const [productSaving, setProductSaving] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [productSuccess, setProductSuccess] = useState<string | null>(null);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  const [bulkFile, setBulkFile] = useState<File | null>(null);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [bulkSuccess, setBulkSuccess] = useState<string | null>(null);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);
  const [deleteProductName, setDeleteProductName] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [users, setUsers] = useState<ProfileWithRole[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [stats, setStats] = useState({ products: 0, activeProducts: 0, users: 0 });
  const [formErrors, setFormErrors] = useState<Record<string, string | null>>({});

  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => { setIsMounted(true); }, []);

  if (!isMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream dark:bg-obsidian">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-warm-gray dark:text-stone-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  const fetchProducts = async () => {
    setProductsLoading(true);
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (error) { console.error('Error fetching products:', error); }
    else { setProducts(data || []); setStats((s) => ({ ...s, products: data?.length || 0, activeProducts: data?.filter((p) => p.active).length || 0 })); }
    setProductsLoading(false);
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.from('profiles').select('id, full_name, email, phone_number, role, created_at').order('created_at', { ascending: false });
    if (error) { console.error('Error fetching users:', error); }
    else { setUsers(data || []); setStats((s) => ({ ...s, users: data?.length || 0 })); }
    setUsersLoading(false);
  };

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    const supabase = supabaseBrowser();
    const { data, error } = await supabase.from('categories').select('*').order('name', { ascending: true });
    if (error) { console.error('Error fetching categories:', error); }
    else { setCategories(data || []); }
    setCategoriesLoading(false);
  };

  useEffect(() => {
    if (activeTab === 'dashboard') Promise.all([fetchProducts(), fetchUsers(), fetchCategories()]);
    else if (activeTab === 'products') { fetchProducts(); fetchCategories(); }
    else if (activeTab === 'users') fetchUsers();
  }, [activeTab]);

  const uploadImage = async (file: File, path: string): Promise<string> => {
    const supabase = supabaseBrowser();
    const fileExt = file.name.split('.').pop();
    const fileName = `${path}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, file, { cacheControl: '3600', upsert: false });
    if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);
    const { data } = supabase.storage.from('product-images').getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleCategoryCreate = async () => {
    if (!newCategoryName.trim()) return;
    setCategorySaving(true);
    const supabase = supabaseBrowser();
    const slug = newCategorySlug.trim() || newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const { error } = await supabase.from('categories').insert({ name: newCategoryName.trim(), slug, description: '' });
    if (error) { console.error('Error creating category:', error); showToast('Failed to create category', 'error'); }
    else { showToast('Category created successfully', 'success'); setNewCategoryName(''); setNewCategorySlug(''); setShowCategoryModal(false); fetchCategories(); }
    setCategorySaving(false);
  };

  const parseCSV = (text: string): any[] => {
    const lines = text.split('\n').filter((line) => line.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    return lines.slice(1).map((line) => { const values = line.split(',').map((v) => v.trim()); const obj: any = {}; headers.forEach((h, i) => { obj[h] = values[i] || ''; }); return obj; });
  };

  const parseExcel = async (file: File): Promise<any[]> => {
    const XLSX = await import('xlsx');
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sheet);
  };

  const handleBulkUpload = async () => {
    if (!bulkFile) return;
    setBulkUploading(true); setBulkError(null); setBulkSuccess(null);
    try {
      let rows: any[] = [];
      if (bulkFile.name.endsWith('.csv')) { const text = await bulkFile.text(); rows = parseCSV(text); }
      else { rows = await parseExcel(bulkFile); }
      if (rows.length === 0) throw new Error('No valid rows found in file');
      const supabase = supabaseBrowser();
      const { error } = await supabase.from('products').upsert(rows.map((row) => ({
        name: row.title || row.name, sku: row.sku || null,
        slug: row.slug || (row.title || row.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
        description: row.description || null, price: parseFloat(row.base_price || row.price) || 0,
        original_price: parseFloat(row.original_price) || 0, discount: parseInt(row.discount || row.discount_percent || 0) || 0,
        discount_price: parseFloat(row.discount_price) || 0, category: row.category || null, category_slug: row.category_slug || null,
        tags: row.tags ? row.tags.split(',').map((t: string) => t.trim()) : [], stock: parseInt(row.stock) || 0,
        active: row.active !== 'false', images: row.image_url ? [row.image_url] : [],
      })), { onConflict: 'sku' });
      if (error) throw new Error(error.message);
      showToast(`Successfully uploaded ${rows.length} products!`, 'success');
      setShowBulkUploadModal(false); setBulkFile(null); fetchProducts();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bulk upload failed';
      setBulkError(message); showToast(message, 'error');
    } finally { setBulkUploading(false); }
  };

  const validateProductForm = () => {
    const errors: Record<string, string | null> = {};
    if (!productForm.name.trim()) errors.name = 'Product name is required';
    if (productForm.price < 0) errors.price = 'Base price must be a positive number';
    if (productForm.discount < 0 || productForm.discount > 100) errors.discount = 'Discount must be between 0 and 100';
    if (productForm.stock < 0) errors.stock = 'Stock cannot be negative';
    if (productForm.discount_price < 0) errors.discount_price = 'Discount price must be a positive number';
    return errors;
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateProductForm();
    setFormErrors(errors);
    if (Object.values(errors).some((err) => err !== null)) { showToast('Please fix the validation errors before submitting', 'error'); return; }
    setProductSaving(true); setProductError(null); setProductSuccess(null);
    try {
      const supabase = supabaseBrowser();
      let imageUrls: string[] = []; let hoverImageUrl: string | null = null;
      if (productImages.length > 0) { for (const file of productImages) { const url = await uploadImage(file, 'products'); imageUrls.push(url); } }
      else if (editingProduct?.images) { imageUrls = editingProduct.images; }
      if (hoverImage) { hoverImageUrl = await uploadImage(hoverImage, 'products/hover'); }
      else if (editingProduct?.hover_image) { hoverImageUrl = editingProduct.hover_image; }
      const productData: any = {
        name: productForm.name, slug: productForm.slug || productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
        sku: productForm.sku || null, description: productForm.description || null, price: Number(productForm.price) || 0,
        inr_price: Number(productForm.inr_price) || 0, original_price: Number(productForm.original_price) || 0,
        discount: Number(productForm.discount) || 0, discount_price: Number(productForm.discount_price) || 0,
        category: productForm.category || null, category_slug: productForm.category_slug || null, subcategory: productForm.subcategory || null,
        tags: productForm.tags.split(',').map((t) => t.trim()).filter(Boolean), occasions: productForm.occasions.split(',').map((t) => t.trim()).filter(Boolean),
        images: imageUrls, hover_image: hoverImageUrl, personalizable: productForm.personalizable,
        material: productForm.material || null, dimensions: productForm.dimensions || null, availability: productForm.availability,
        featured: productForm.featured, bestseller: productForm.bestseller, new_arrival: productForm.new_arrival,
        corporate_favorite: productForm.corporate_favorite, stock: Number(productForm.stock) || 0, active: productForm.active,
      };
      let error;
      if (editingProduct) { const { error: updateError } = await supabase.from('products').update(productData).eq('id', editingProduct.id); error = updateError; }
      else { const { error: insertError } = await supabase.from('products').insert(productData); error = insertError; }
      if (error) throw new Error(error.message);
      showToast(editingProduct ? 'Product updated successfully!' : 'Product created successfully!', 'success');
      setShowProductModal(false); setEditingProduct(null); resetProductForm(); fetchProducts();
    } catch (err) {
      setProductError(err instanceof Error ? err.message : 'An error occurred');
      showToast(err instanceof Error ? err.message : 'An error occurred', 'error');
    } finally { setProductSaving(false); }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    setIsDeleting(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) { console.error('Error deleting product:', error); showToast('Failed to delete product', 'error'); }
    else { showToast('Product deleted successfully', 'success'); fetchProducts(); }
    setDeleteProductId(null); setDeleteProductName(''); setIsDeleting(false);
  };

  const toggleProductStatus = async (id: string, active: boolean) => {
    const supabase = supabaseBrowser();
    const { error } = await supabase.from('products').update({ active: !active }).eq('id', id);
    if (error) { console.error('Error updating product:', error); }
    else { fetchProducts(); }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name, slug: product.slug || '', sku: product.sku || '', description: product.description || '',
      price: product.price, inr_price: product.inr_price || 0, original_price: product.original_price || 0,
      discount: product.discount || 0, discount_price: product.discount_price || 0, category: product.category || '',
      category_slug: product.category_slug || '', subcategory: product.subcategory || '',
      tags: (product.tags || []).join(', '), occasions: (product.occasions || []).join(', '),
      personalizable: product.personalizable, material: product.material || '', dimensions: product.dimensions || '',
      availability: product.availability || 'in_stock', featured: product.featured, bestseller: product.bestseller,
      new_arrival: product.new_arrival, corporate_favorite: product.corporate_favorite, stock: product.stock, active: product.active,
    });
    setShowProductModal(true);
  };

  const resetProductForm = () => {
    setProductForm({ name: '', slug: '', sku: '', description: '', price: 0, inr_price: 0, original_price: 0, discount: 0, discount_price: 0, category: '', category_slug: '', subcategory: '', tags: '', occasions: '', personalizable: false, material: '', dimensions: '', availability: 'in_stock', featured: false, bestseller: false, new_arrival: false, corporate_favorite: false, stock: 0, active: true });
    setProductImages([]); setHoverImage(null); setFormErrors({});
  };

  const toggleUserRole = async (userId: string, currentRole: string) => {
    setUpdatingUserId(userId);
    const supabase = supabaseBrowser();
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    const { error } = await supabase.rpc('set_user_role', { target_user_id: userId, new_role: newRole });
    if (error) { console.error('Error updating user role:', error); showToast('Failed to update user role. Make sure the migration has been applied.', 'error'); }
    else { showToast(`User role updated to ${newRole}`, 'success'); fetchUsers(); }
    setUpdatingUserId(null);
  };

  const filteredProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q) || p.tags?.some((t) => t.toLowerCase().includes(q));
  });

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return u.email?.toLowerCase().includes(q) || u.full_name?.toLowerCase().includes(q);
  });

  const signOut = async () => { const supabase = supabaseBrowser(); await supabase.auth.signOut(); };

  return (
    <div className="min-h-screen bg-cream dark:bg-obsidian">
      <header className="bg-white dark:bg-stone-900 border-b border-soft-beige/30 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 -ml-2 text-charcoal dark:text-ivory" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle menu">
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div>
              <h1 className="font-display text-xl text-charcoal dark:text-ivory">Admin Panel</h1>
              <p className="text-xs text-warm-gray dark:text-stone-400">Welcome, {profile.full_name || user.email}</p>
            </div>
          </div>
          <button onClick={async () => { await signOut(); router.push('/'); }} className="flex items-center gap-2 px-4 py-2 text-sm text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-8">
          <aside className={`${sidebarOpen ? 'block' : 'hidden'} lg:block w-full lg:w-64 flex-shrink-0`}>
            <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 p-2 rounded-sm">
              {[
                { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
                { id: 'products' as Tab, label: 'Products', icon: Package },
                { id: 'users' as Tab, label: 'Users', icon: Users },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors duration-300 rounded-sm ${activeTab === tab.id ? 'bg-cream dark:bg-stone-800 text-charcoal dark:text-ivory' : 'text-warm-gray dark:text-stone-400 hover:text-charcoal dark:hover:text-ivory hover:bg-cream/50 dark:hover:bg-stone-800/50'}`}>
                    <Icon className="w-4 h-4" /> {tab.label}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="flex-1">
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 p-6 rounded-sm">
                  <p className="text-xs text-warm-gray dark:text-stone-400 uppercase tracking-wider mb-2">Total Products</p>
                  <p className="text-3xl font-display text-charcoal dark:text-ivory">{stats.products}</p>
                </div>
                <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 p-6 rounded-sm">
                  <p className="text-xs text-warm-gray dark:text-stone-400 uppercase tracking-wider mb-2">Active Products</p>
                  <p className="text-3xl font-display text-charcoal dark:text-ivory">{stats.activeProducts}</p>
                </div>
                <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 p-6 rounded-sm">
                  <p className="text-xs text-warm-gray dark:text-stone-400 uppercase tracking-wider mb-2">Total Users</p>
                  <p className="text-3xl font-display text-charcoal dark:text-ivory">{stats.users}</p>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 rounded-sm">
                <div className="p-6 border-b border-soft-beige/30 dark:border-stone-800 flex items-center justify-between">
                  <h2 className="font-display text-xl text-charcoal dark:text-ivory">Products</h2>
                  <div className="flex gap-3">
                    <button onClick={() => setShowBulkUploadModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors">
                      <Upload className="w-4 h-4" /> Bulk Upload
                    </button>
                    <button onClick={() => { setEditingProduct(null); resetProductForm(); setShowProductModal(true); }} className="flex items-center gap-2 px-4 py-2 text-sm text-ivory bg-charcoal hover:bg-obsidian transition-colors">
                      <Plus className="w-4 h-4" /> Add Product
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <div className="relative">
                      <input type="text" value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search products..." className="w-full pl-10 pr-4 py-2.5 border border-soft-beige/50 dark:border-stone-700 bg-ivory dark:bg-stone-800 focus:outline-none focus:border-accent transition-colors text-sm text-charcoal dark:text-ivory" />
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray dark:text-stone-400" />
                    </div>
                  </div>
                  {productsLoading ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p className="text-warm-gray dark:text-stone-400">Loading products...</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-soft-beige/30 dark:border-stone-800">
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Product</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">SKU</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Category</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Price</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Stock</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Status</th>
                            <th className="text-right py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredProducts.map((product) => (
                            <tr key={product.id} className="border-b border-soft-beige/20 dark:border-stone-800 hover:bg-cream/30 dark:hover:bg-stone-800/30">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-cream dark:bg-stone-800 rounded overflow-hidden flex-shrink-0">
                                    <img src={product.images?.[0] || FALLBACK_IMAGE} alt={product.name} className="w-full h-full object-cover" />
                                  </div>
                                  <div>
                                    <p className="font-medium text-charcoal dark:text-ivory line-clamp-1">{product.name}</p>
                                    <p className="text-xs text-warm-gray dark:text-stone-400">{product.subcategory}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{product.sku || '-'}</td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{product.category || '-'}</td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">₹{product.price.toLocaleString('en-IN')}</td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{product.stock}</td>
                              <td className="py-3 px-4">
                                <button onClick={() => toggleProductStatus(product.id, product.active)} className={`px-2 py-1 text-xs font-medium rounded-full ${product.active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                                  {product.active ? 'Active' : 'Inactive'}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button onClick={() => handleEditProduct(product)} className="p-2 text-charcoal dark:text-ivory hover:bg-cream dark:hover:bg-stone-800 rounded-lg transition-colors" title="Edit"><Edit className="w-4 h-4" /></button>
                                  <button onClick={() => { setDeleteProductId(product.id); setDeleteProductName(product.name); }} className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4" /></button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {filteredProducts.length === 0 && <div className="text-center py-12"><p className="text-warm-gray dark:text-stone-400">No products found</p></div>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="bg-white dark:bg-stone-900 border border-soft-beige/30 dark:border-stone-800 rounded-sm">
                <div className="p-6 border-b border-soft-beige/30 dark:border-stone-800">
                  <h2 className="font-display text-xl text-charcoal dark:text-ivory">Users Directory</h2>
                </div>
                <div className="p-6">
                  <div className="mb-4">
                    <div className="relative">
                      <input type="text" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search users..." className="w-full pl-10 pr-4 py-2.5 border border-soft-beige/50 dark:border-stone-700 bg-ivory dark:bg-stone-800 focus:outline-none focus:border-accent transition-colors text-sm text-charcoal dark:text-ivory" />
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray dark:text-stone-400" />
                    </div>
                  </div>
                  {usersLoading ? (
                    <div className="text-center py-12">
                      <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                      <p className="text-warm-gray dark:text-stone-400">Loading users...</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-soft-beige/30 dark:border-stone-800">
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Name</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Email</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Phone</th>
                            <th className="text-left py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Role</th>
                            <th className="text-right py-3 px-4 font-medium text-warm-gray dark:text-stone-400">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map((u) => (
                            <tr key={u.id} className="border-b border-soft-beige/20 dark:border-stone-800 hover:bg-cream/30 dark:hover:bg-stone-800/30">
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{u.full_name || '-'}</td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{u.email}</td>
                              <td className="py-3 px-4 text-charcoal dark:text-ivory">{u.phone_number || '-'}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${u.role === 'admin' ? 'bg-accent/10 text-accent' : 'bg-cream text-warm-gray'}`}>{u.role}</span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button onClick={() => toggleUserRole(u.id, u.role)} disabled={updatingUserId === u.id} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors disabled:opacity-50">
                                  {updatingUserId === u.id ? <div className="w-3 h-3 border border-charcoal border-t-transparent rounded-full animate-spin" /> : u.role === 'admin' ? <><Users className="w-3 h-3" /> Demote</> : <><UserCheck className="w-3 h-3" /> Promote</>}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {filteredUsers.length === 0 && <div className="text-center py-12"><p className="text-warm-gray dark:text-stone-400">No users found</p></div>}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowProductModal(false)} />
          <div className="relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-soft-beige/30 dark:border-stone-800 rounded-sm">
            <div className="p-6 border-b border-soft-beige/30 dark:border-stone-800 flex items-center justify-between">
              <h3 className="font-display text-xl text-charcoal dark:text-ivory">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowProductModal(false)} className="p-2 text-warm-gray dark:text-stone-400 hover:text-charcoal dark:hover:text-ivory transition-colors"><XIcon className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleProductSubmit} className="p-6 space-y-6">
              {productError && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"><p className="text-sm text-red-600 dark:text-red-400">{productError}</p></div>}
              {productSuccess && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4"><p className="text-sm text-green-600 dark:text-green-400">{productSuccess}</p></div>}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Product Name *</label>
                  <input type="text" required value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className={`w-full px-4 py-3 bg-cream dark:bg-stone-800 border rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent ${formErrors.name ? 'border-red-500 dark:border-red-400' : 'border-soft-beige/30 dark:border-stone-700'}`} />
                  {formErrors.name && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Slug</label>
                  <input type="text" value={productForm.slug} onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">SKU</label>
                  <input type="text" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Category</label>
                  <select value={productForm.category} onChange={(e) => { const cat = categories.find((c) => c.name === e.target.value); setProductForm({ ...productForm, category: e.target.value, category_slug: cat?.slug || '' }); }} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent">
                    <option value="">Select category</option>
                    {categories.map((cat) => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                  </select>
                  <button type="button" onClick={() => setShowCategoryModal(true)} className="mt-2 flex items-center gap-1 text-sm text-accent hover:text-charcoal dark:hover:text-ivory transition-colors">
                    <PlusIcon className="w-4 h-4" /> Add New Category
                  </button>
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Base Price (₹) *</label>
                  <input type="number" required min="0" step="0.01" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: parseFloat(e.target.value) || 0 })} className={`w-full px-4 py-3 bg-cream dark:bg-stone-800 border rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent ${formErrors.price ? 'border-red-500 dark:border-red-400' : 'border-soft-beige/30 dark:border-stone-700'}`} />
                  {formErrors.price && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.price}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Original Price (₹)</label>
                  <input type="number" min="0" step="0.01" value={productForm.original_price} onChange={(e) => setProductForm({ ...productForm, original_price: parseFloat(e.target.value) || 0 })} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Discount (%)</label>
                  <input type="number" min="0" max="100" value={productForm.discount} onChange={(e) => setProductForm({ ...productForm, discount: parseInt(e.target.value) || 0 })} className={`w-full px-4 py-3 bg-cream dark:bg-stone-800 border rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent ${formErrors.discount ? 'border-red-500 dark:border-red-400' : 'border-soft-beige/30 dark:border-stone-700'}`} />
                  {formErrors.discount && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.discount}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Discount Price (₹)</label>
                  <input type="number" min="0" step="0.01" value={productForm.discount_price} onChange={(e) => setProductForm({ ...productForm, discount_price: parseFloat(e.target.value) || 0 })} className={`w-full px-4 py-3 bg-cream dark:bg-stone-800 border rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent ${formErrors.discount_price ? 'border-red-500 dark:border-red-400' : 'border-soft-beige/30 dark:border-stone-700'}`} />
                  {formErrors.discount_price && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.discount_price}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Stock</label>
                  <input type="number" min="0" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })} className={`w-full px-4 py-3 bg-cream dark:bg-stone-800 border rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent ${formErrors.stock ? 'border-red-500 dark:border-red-400' : 'border-soft-beige/30 dark:border-stone-700'}`} />
                  {formErrors.stock && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{formErrors.stock}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Availability</label>
                  <select value={productForm.availability} onChange={(e) => setProductForm({ ...productForm, availability: e.target.value })} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent">
                    <option value="in_stock">In Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                    <option value="preorder">Pre-Order</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Description</label>
                  <textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} rows={3} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Tags</label>
                  <input type="text" value={productForm.tags} onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })} placeholder="e.g. corporate, premium, custom" className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-soft-beige/30 dark:border-stone-800">
                <button type="button" onClick={() => setShowProductModal(false)} className="px-4 py-2 text-sm text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors">Cancel</button>
                <button type="submit" disabled={productSaving} className="px-4 py-2 text-sm text-ivory bg-charcoal hover:bg-obsidian transition-colors disabled:opacity-50">
                  {productSaving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowCategoryModal(false)} />
          <div className="relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-md border border-soft-beige/30 dark:border-stone-800 rounded-sm">
            <div className="p-6 border-b border-soft-beige/30 dark:border-stone-800 flex items-center justify-between">
              <h3 className="font-display text-xl text-charcoal dark:text-ivory">Add New Category</h3>
              <button onClick={() => setShowCategoryModal(false)} className="p-2 text-warm-gray dark:text-stone-400 hover:text-charcoal dark:hover:text-ivory transition-colors"><XIcon className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Category Name *</label>
                <input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Slug</label>
                <input type="text" value={newCategorySlug} onChange={(e) => setNewCategorySlug(e.target.value)} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowCategoryModal(false)} className="px-4 py-2 text-sm text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors">Cancel</button>
                <button type="button" onClick={handleCategoryCreate} disabled={categorySaving} className="px-4 py-2 text-sm text-ivory bg-charcoal hover:bg-obsidian transition-colors disabled:opacity-50">
                  {categorySaving ? 'Creating...' : 'Create Category'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowBulkUploadModal(false)} />
          <div className="relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-md border border-soft-beige/30 dark:border-stone-800 rounded-sm">
            <div className="p-6 border-b border-soft-beige/30 dark:border-stone-800 flex items-center justify-between">
              <h3 className="font-display text-xl text-charcoal dark:text-ivory">Bulk Upload Products</h3>
              <button onClick={() => setShowBulkUploadModal(false)} className="p-2 text-warm-gray dark:text-stone-400 hover:text-charcoal dark:hover:text-ivory transition-colors"><XIcon className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {bulkError && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"><p className="text-sm text-red-600 dark:text-red-400">{bulkError}</p></div>}
              {bulkSuccess && <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4"><p className="text-sm text-green-600 dark:text-green-400">{bulkSuccess}</p></div>}
              <div>
                <label className="block text-sm font-medium text-charcoal dark:text-ivory mb-2">Upload CSV or Excel</label>
                <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => setBulkFile(e.target.files?.[0] || null)} className="w-full px-4 py-3 bg-cream dark:bg-stone-800 border border-soft-beige/30 dark:border-stone-700 rounded-lg text-charcoal dark:text-ivory focus:outline-none focus:border-accent" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowBulkUploadModal(false)} className="px-4 py-2 text-sm text-charcoal dark:text-ivory border border-soft-beige/50 dark:border-stone-700 hover:bg-cream dark:hover:bg-stone-800 transition-colors">Cancel</button>
                <button type="button" onClick={handleBulkUpload} disabled={bulkUploading || !bulkFile} className="px-4 py-2 text-sm text-ivory bg-charcoal hover:bg-obsidian transition-colors disabled:opacity-50">
                  {bulkUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <DeleteModal
        isOpen={!!deleteProductId}
        onClose={() => { setDeleteProductId(null); setDeleteProductName(''); }}
        onConfirm={() => deleteProductId && handleDeleteProduct(deleteProductId, deleteProductName)}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteProductName}"? This action cannot be undone.`}
        loading={isDeleting}
      />
    </div>
  );
}