"use client"

import { useState, useEffect } from 'react'
import { Search, Star, TrendingUp, BadgeCheck, MessageSquare, ThumbsUp, Filter, X, Plus, Package, Edit, Trash2 } from 'lucide-react'

// Tipos
interface Product {
  id: string
  name: string
  seller: string
  price: number
  image: string
  rating: number
  reviewCount: number
  isPremium: boolean
  category: string
  trending: boolean
  description?: string
}

interface Review {
  id: string
  productId: string
  userName: string
  rating: number
  comment: string
  date: string
  helpful: number
}

interface Seller {
  id: string
  name: string
  isPremium: boolean
}

export default function TikTokShopFeedback() {
  const [products, setProducts] = useState<Product[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [filterCategory, setFilterCategory] = useState('all')
  const [currentView, setCurrentView] = useState<'home' | 'seller'>('home')
  const [sellerName, setSellerName] = useState('')
  const [showSellerModal, setShowSellerModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [newReview, setNewReview] = useState({
    userName: '',
    rating: 5,
    comment: ''
  })
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    image: '',
    category: 'Eletrônicos',
    description: ''
  })

  // Carregar dados do Local Storage
  useEffect(() => {
    const savedProducts = localStorage.getItem('tiktokShopProducts')
    const savedReviews = localStorage.getItem('tiktokShopReviews')
    const savedSeller = localStorage.getItem('tiktokShopSeller')
    
    if (savedSeller) {
      setSellerName(savedSeller)
    }

    if (savedProducts) {
      setProducts(JSON.parse(savedProducts))
    } else {
      // Produtos iniciais de exemplo
      const initialProducts: Product[] = [
        {
          id: '1',
          name: 'Fone Bluetooth Premium TWS',
          seller: 'TechStore Brasil',
          price: 89.90,
          image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=400&fit=crop',
          rating: 4.8,
          reviewCount: 234,
          isPremium: true,
          category: 'Eletrônicos',
          trending: true,
          description: 'Fone de ouvido Bluetooth com cancelamento de ruído ativo, bateria de longa duração e qualidade de som premium.'
        },
        {
          id: '2',
          name: 'Kit Skincare Coreano 5 Passos',
          seller: 'K-Beauty Shop',
          price: 129.90,
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&h=400&fit=crop',
          rating: 4.9,
          reviewCount: 567,
          isPremium: true,
          category: 'Beleza',
          trending: true,
          description: 'Kit completo de skincare coreano com 5 produtos essenciais para uma pele radiante e saudável.'
        },
        {
          id: '3',
          name: 'Relógio Smartwatch Fitness',
          seller: 'FitGear',
          price: 199.90,
          image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
          rating: 4.6,
          reviewCount: 189,
          isPremium: false,
          category: 'Eletrônicos',
          trending: true,
          description: 'Smartwatch com monitoramento de atividades físicas, frequência cardíaca e notificações inteligentes.'
        }
      ]
      setProducts(initialProducts)
      localStorage.setItem('tiktokShopProducts', JSON.stringify(initialProducts))
    }

    if (savedReviews) {
      setReviews(JSON.parse(savedReviews))
    } else {
      const initialReviews: Review[] = [
        {
          id: '1',
          productId: '1',
          userName: 'Maria Silva',
          rating: 5,
          comment: 'Produto excelente! Som muito bom e bateria dura bastante.',
          date: new Date().toISOString(),
          helpful: 12
        }
      ]
      setReviews(initialReviews)
      localStorage.setItem('tiktokShopReviews', JSON.stringify(initialReviews))
    }
  }, [])

  // Salvar reviews no Local Storage
  useEffect(() => {
    if (reviews.length > 0) {
      localStorage.setItem('tiktokShopReviews', JSON.stringify(reviews))
    }
  }, [reviews])

  // Salvar produtos no Local Storage
  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('tiktokShopProducts', JSON.stringify(products))
    }
  }, [products])

  // Filtrar produtos
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.seller.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory
    const matchesSeller = currentView === 'seller' ? product.seller === sellerName : true
    return matchesSearch && matchesCategory && matchesSeller
  })

  // Produtos em destaque (premium primeiro, depois por rating)
  const featuredProducts = [...filteredProducts].sort((a, b) => {
    if (a.isPremium && !b.isPremium) return -1
    if (!a.isPremium && b.isPremium) return 1
    return b.rating - a.rating
  })

  // Adicionar review
  const handleSubmitReview = () => {
    if (!selectedProduct || !newReview.userName || !newReview.comment) {
      alert('Por favor, preencha todos os campos!')
      return
    }

    const review: Review = {
      id: Date.now().toString(),
      productId: selectedProduct.id,
      userName: newReview.userName,
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString(),
      helpful: 0
    }

    const updatedReviews = [...reviews, review]
    setReviews(updatedReviews)

    // Atualizar contagem de reviews do produto
    const updatedProducts = products.map(p => 
      p.id === selectedProduct.id 
        ? { ...p, reviewCount: p.reviewCount + 1, rating: ((p.rating * p.reviewCount) + newReview.rating) / (p.reviewCount + 1) }
        : p
    )
    setProducts(updatedProducts)

    setNewReview({ userName: '', rating: 5, comment: '' })
    setShowReviewModal(false)
    alert('Avaliação enviada com sucesso!')
  }

  // Marcar review como útil
  const handleHelpful = (reviewId: string) => {
    const updatedReviews = reviews.map(r =>
      r.id === reviewId ? { ...r, helpful: r.helpful + 1 } : r
    )
    setReviews(updatedReviews)
  }

  // Configurar vendedor
  const handleSetupSeller = () => {
    if (!sellerName.trim()) {
      alert('Por favor, digite o nome da sua loja!')
      return
    }
    localStorage.setItem('tiktokShopSeller', sellerName)
    setShowSellerModal(false)
    setCurrentView('seller')
  }

  // Adicionar produto
  const handleAddProduct = () => {
    if (!newProduct.name || !newProduct.price || !newProduct.image || !newProduct.description) {
      alert('Por favor, preencha todos os campos!')
      return
    }

    const product: Product = {
      id: Date.now().toString(),
      name: newProduct.name,
      seller: sellerName,
      price: parseFloat(newProduct.price),
      image: newProduct.image,
      rating: 0,
      reviewCount: 0,
      isPremium: true,
      category: newProduct.category,
      trending: false,
      description: newProduct.description
    }

    setProducts([...products, product])
    setNewProduct({ name: '', price: '', image: '', category: 'Eletrônicos', description: '' })
    alert('Produto anunciado com sucesso!')
  }

  // Editar produto
  const handleEditProduct = () => {
    if (!editingProduct || !newProduct.name || !newProduct.price || !newProduct.image || !newProduct.description) {
      alert('Por favor, preencha todos os campos!')
      return
    }

    const updatedProducts = products.map(p =>
      p.id === editingProduct.id
        ? {
            ...p,
            name: newProduct.name,
            price: parseFloat(newProduct.price),
            image: newProduct.image,
            category: newProduct.category,
            description: newProduct.description
          }
        : p
    )

    setProducts(updatedProducts)
    setEditingProduct(null)
    setNewProduct({ name: '', price: '', image: '', category: 'Eletrônicos', description: '' })
    alert('Produto atualizado com sucesso!')
  }

  // Deletar produto
  const handleDeleteProduct = (productId: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      setProducts(products.filter(p => p.id !== productId))
      alert('Produto excluído com sucesso!')
    }
  }

  // Abrir modal de edição
  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    setNewProduct({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
      category: product.category,
      description: product.description || ''
    })
  }

  const categories = ['all', 'Eletrônicos', 'Beleza', 'Moda', 'Casa']

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-pink-500 to-purple-600 p-2 rounded-xl">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                  TikTok Shop Reviews
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Feedback real de compradores
                </p>
              </div>
            </div>
            
            {/* Navegação */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentView('home')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  currentView === 'home'
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                Início
              </button>
              {sellerName ? (
                <button
                  onClick={() => setCurrentView('seller')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    currentView === 'seller'
                      ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Package className="w-4 h-4" />
                  Meus Produtos
                </button>
              ) : (
                <button
                  onClick={() => setShowSellerModal(true)}
                  className="px-4 py-2 rounded-lg font-medium bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg transition-all"
                >
                  Área do Vendedor
                </button>
              )}
            </div>
          </div>

          {/* Barra de pesquisa */}
          <div className="relative w-full mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar produtos ou vendedores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Filtros de categoria */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
            <Filter className="w-4 h-4 text-slate-600 dark:text-slate-400 flex-shrink-0" />
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  filterCategory === cat
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                {cat === 'all' ? 'Todos' : cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Banner Vendedores Premium */}
      {currentView === 'home' && (
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-6 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <BadgeCheck className="w-8 h-8" />
              <div>
                <h2 className="text-xl font-bold">Área Premium para Vendedores</h2>
                <p className="text-sm opacity-90">Destaque seus produtos por apenas R$ 15/mês</p>
              </div>
            </div>
            <button
              onClick={() => sellerName ? setCurrentView('seller') : setShowSellerModal(true)}
              className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-slate-100 transition-all shadow-lg"
            >
              Anunciar Agora
            </button>
          </div>
        </div>
      )}

      {/* Área do Vendedor */}
      {currentView === 'seller' && sellerName && (
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-6 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BadgeCheck className="w-8 h-8" />
                <div>
                  <h2 className="text-xl font-bold">{sellerName}</h2>
                  <p className="text-sm opacity-90">Vendedor Premium - Gerencie seus produtos</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditingProduct(null)
                  setNewProduct({ name: '', price: '', image: '', category: 'Eletrônicos', description: '' })
                }}
                className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-slate-100 transition-all shadow-lg flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Novo Produto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Produtos */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'home' && (
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Produtos em Destaque
            </h2>
          </div>
        )}

        {/* Formulário de Produto (Área do Vendedor) */}
        {currentView === 'seller' && !editingProduct && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
              Anunciar Novo Produto
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nome do Produto
                </label>
                <input
                  type="text"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="Ex: Fone Bluetooth Premium"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Preço (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="99.90"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  URL da Imagem
                </label>
                <input
                  type="url"
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Categoria
                </label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                >
                  <option value="Eletrônicos">Eletrônicos</option>
                  <option value="Beleza">Beleza</option>
                  <option value="Moda">Moda</option>
                  <option value="Casa">Casa</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Descrição do Produto
                </label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="Descreva seu produto em detalhes..."
                />
              </div>
            </div>

            <button
              onClick={handleAddProduct}
              className="mt-4 w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Publicar Produto
            </button>
          </div>
        )}

        {/* Modal de Edição */}
        {editingProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  Editar Produto
                </h3>
                <button
                  onClick={() => {
                    setEditingProduct(null)
                    setNewProduct({ name: '', price: '', image: '', category: 'Eletrônicos', description: '' })
                  }}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Nome do Produto
                    </label>
                    <input
                      type="text"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Preço (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      URL da Imagem
                    </label>
                    <input
                      type="url"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Categoria
                    </label>
                    <select
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                    >
                      <option value="Eletrônicos">Eletrônicos</option>
                      <option value="Beleza">Beleza</option>
                      <option value="Moda">Moda</option>
                      <option value="Casa">Casa</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Descrição do Produto
                    </label>
                    <textarea
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      rows={4}
                      className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <button
                  onClick={handleEditProduct}
                  className="mt-4 w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
                >
                  Salvar Alterações
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid de Produtos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map(product => (
            <div
              key={product.id}
              className={`bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden transition-all hover:shadow-2xl hover:scale-105 ${
                product.isPremium ? 'ring-2 ring-purple-500' : ''
              }`}
            >
              {/* Badge Premium */}
              {product.isPremium && (
                <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-bold px-3 py-1 flex items-center gap-1">
                  <BadgeCheck className="w-4 h-4" />
                  VENDEDOR PREMIUM
                </div>
              )}

              {/* Imagem do Produto */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.trending && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    TRENDING
                  </div>
                )}
              </div>

              {/* Informações do Produto */}
              <div className="p-4">
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-1">
                  {product.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                  por {product.seller}
                </p>

                {/* Descrição */}
                {product.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">
                    {product.description}
                  </p>
                )}

                {/* Rating */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {product.rating > 0 ? product.rating.toFixed(1) : 'Novo'}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({product.reviewCount} avaliações)
                  </span>
                </div>

                {/* Preço e Ações */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-bold text-purple-600">
                    R$ {product.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedProduct(product)
                      setShowReviewModal(true)
                    }}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:shadow-lg transition-all"
                  >
                    Avaliar
                  </button>
                </div>

                {/* Ver Reviews */}
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="w-full text-purple-600 dark:text-purple-400 text-sm font-medium hover:underline flex items-center justify-center gap-1 mb-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Ver {reviews.filter(r => r.productId === product.id).length} comentários
                </button>

                {/* Ações do Vendedor */}
                {currentView === 'seller' && product.seller === sellerName && (
                  <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <button
                      onClick={() => openEditModal(product)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-all"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {featuredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-600 dark:text-slate-400 text-lg">
              {currentView === 'seller' 
                ? 'Você ainda não tem produtos anunciados. Comece agora!'
                : 'Nenhum produto encontrado. Tente outra busca!'}
            </p>
          </div>
        )}
      </main>

      {/* Modal de Reviews */}
      {selectedProduct && !showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Avaliações - {selectedProduct.name}
              </h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {reviews
                .filter(r => r.productId === selectedProduct.id)
                .map(review => (
                  <div
                    key={review.id}
                    className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {review.userName}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(review.date).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mb-3">
                      {review.comment}
                    </p>
                    <button
                      onClick={() => handleHelpful(review.id)}
                      className="flex items-center gap-1 text-sm text-purple-600 dark:text-purple-400 hover:underline"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      Útil ({review.helpful})
                    </button>
                  </div>
                ))}

              {reviews.filter(r => r.productId === selectedProduct.id).length === 0 && (
                <p className="text-center text-slate-600 dark:text-slate-400 py-8">
                  Ainda não há avaliações para este produto. Seja o primeiro!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Nova Review */}
      {showReviewModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl max-w-md w-full">
            <div className="border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Avaliar Produto
              </h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Seu Nome
                </label>
                <input
                  type="text"
                  value={newReview.userName}
                  onChange={(e) => setNewReview({ ...newReview, userName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="Digite seu nome"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Avaliação
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= newReview.rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Comentário
                </label>
                <textarea
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="Compartilhe sua experiência com este produto..."
                />
              </div>

              <button
                onClick={handleSubmitReview}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Enviar Avaliação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Configuração do Vendedor */}
      {showSellerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl max-w-md w-full">
            <div className="border-b border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                Área do Vendedor
              </h3>
              <button
                onClick={() => setShowSellerModal(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-3">
                  <BadgeCheck className="w-6 h-6 text-purple-600 flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-bold text-purple-900 dark:text-purple-100 mb-1">
                      Plano Premium - R$ 15/mês
                    </h4>
                    <ul className="text-sm text-purple-800 dark:text-purple-200 space-y-1">
                      <li>✓ Produtos em destaque</li>
                      <li>✓ Badge de vendedor premium</li>
                      <li>✓ Prioridade nos resultados</li>
                      <li>✓ Página exclusiva para anúncios</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nome da sua Loja
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-purple-500 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100"
                  placeholder="Ex: Minha Loja TikTok"
                />
              </div>

              <button
                onClick={handleSetupSeller}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
              >
                Começar a Vender
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
