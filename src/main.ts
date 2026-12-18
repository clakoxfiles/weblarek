import './scss/styles.scss';

// Models
import { Products } from './components/models/Products';
import { Checkout } from './components/models/Checkout';
import { Buyer } from './components/models/Buyer';

// Views
import { Gallery } from './components/views/Gallery';
import { CardCatalog } from './components/views/Card/CardCatalog';
import { Modal } from './components/views/Modal';
import { Basket } from './components/views/Basket';
import { CardPreview } from './components/views/Card/CardPreview';
import { CardBasket } from './components/views/Card/CardBasket';
import { Header } from './components/views/Header';

// EventEmitter
import { EventEmitter } from './components/base/Events';

// API
import { Api } from './components/base/Api';
import { Communication } from './components/API/Communication';
import { IOrderRequest, IProduct } from './types';

// Utils
import { API_URL, CDN_URL, categoryMap } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';
import { Card } from './components/views/Card/Card';

const events = new EventEmitter()
const products = new Products(events)
const checkout = new Checkout(events)
const buyer = new Buyer(events)

// API
const api = new Api(API_URL)
const communication = new Communication(api)

communication.getData()
  .then(responce => {
    products.allProducts = responce.items
  })
  .catch(error => {
    console.error('Ошибка при получении товаров с сервера:', error)
  })

// Основные View
const header = new Header(events, ensureElement<HTMLElement>('.header'))
const basket = new Basket(events, cloneTemplate<HTMLElement>('#basket'))
const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'))
const preview = new CardPreview(cloneTemplate<HTMLElement>('#card-preview'), { onClick() {
  events.emit('card-preview:add-clicked')
}})

// Модальное окно
const modal = new Modal(events, ensureElement<HTMLElement>('.modal'))
events.on('modal:closed', () => {
  modal.render({
    isOpen: false
  })
})

// Каталог
events.on('products:changed', () => {
  const cardsArray: HTMLElement[] = []

  products.allProducts.forEach(product => {
    const card = new CardCatalog(cloneTemplate<HTMLElement>('#card-catalog'), { onClick() {
      events.emit('card-catalog:clicked', product)
    }})

    cardsArray.push(card.render({
      title: product.title,
      price: product.price,
      image: `${CDN_URL}${product.image}`,
      category: product.category as keyof typeof categoryMap
    }))
  })
  gallery.render({ catalog: cardsArray })
})

// Подробное отображение карточки
events.on('card-catalog:clicked', (product: IProduct) => {
  products.inspectedProduct = product
})

function setPreviewCardText(product: IProduct): string {
  const canAddToCart = product.price !== null

  let buttonText
  if (!canAddToCart) {
    buttonText = 'Недоступно'
  } else if (checkout.isProductInCheckout(product.id)) {
    buttonText = 'Удалить из корзины'
  } else {
    buttonText = 'Купить'
  }

  return buttonText
}

events.on('product:inspected', () => {
  const product = products.inspectedProduct
  if (!product) return

  const canAddToCart = product.price !== null
  const buttonText = setPreviewCardText(product)

  modal.render({
    content: preview.render({
      title: product.title,
      price: product.price,
      image: `${CDN_URL}${product.image}`,
      category: product.category as keyof typeof categoryMap,
      text: product.description,
      buttonText,
      canAddToCart
    }),
    isOpen: true
  })
})

// Корзина
// Добавление товара через кнопку в карточке-превью
events.on('card-preview:add-clicked', () => {
  const product = products.inspectedProduct
  if (!product) return

  if (checkout.isProductInCheckout(product.id)) {
    checkout.deleteProduct(product)
  } else {
    checkout.addProduct(product)
  }
})

// Изменение модели данных Корзины
events.on('checkout:changed', () => {
  header.render({
    counter: checkout.getQuantity()
  })

  const basketCardsArray: HTMLElement[] = []

  checkout.productsInCheckout.forEach((product, i) => {
    const basketCard = new CardBasket(cloneTemplate<HTMLElement>('#card-basket'), {onClick() {
      events.emit('card-basket:delete-clicked', product)
    },})

    basketCardsArray.push(basketCard.render({
      title: product.title,
      price: product.price,
      index: String(i + 1)
    }))
  })

  const canOrder = basketCardsArray.length > 0
  basket.render({
      basketList: basketCardsArray,
      basketSum: checkout.getSum(),
      canOrder
  })

  const product = products.inspectedProduct
  if (!product) return

  const canAddToCart = product.price !== null
  const buttonText = setPreviewCardText(product)

  preview.render({
    canAddToCart,
    buttonText
  })
})

// Кнопка открытия корзины в хедере
events.on('header:basket-clicked', () => {
  modal.render({
    content: basket.render(),
    isOpen: true
  })
})

events.on('card-basket:delete-clicked', (product: IProduct) => {
  checkout.deleteProduct(product)
})