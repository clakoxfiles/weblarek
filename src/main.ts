import './scss/styles.scss';

// Models
import { Products } from './components/models/Products';
import { Checkout } from './components/models/Checkout';
import { Buyer } from './components/models/Buyer';

// Views
import { Gallery } from './components/views/Gallery';
import { CardCatalog } from './components/views/Card/CardCatalog';
import { Modal } from './components/views/Modal';
import { CardPreview } from './components/views/Card/CardPreview';

// EventEmitter
import { EventEmitter } from './components/base/Events';

// API
import { Api } from './components/base/Api';
import { Communication } from './components/API/Communication';
import { IOrderRequest, IProduct } from './types';

// Utils
import { API_URL, CDN_URL, categoryMap } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter()
const products = new Products(events)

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

// Каталог
events.on('products:changed', () => {
  const cardsArray: HTMLElement[] = []

  products.allProducts.forEach(product => {
    // const cloneCard = cloneTemplate<HTMLElement>('#card-catalog')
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

  const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'))
  gallery.render({ catalog: cardsArray })
})

// Модальное окно
const modal = new Modal(events, ensureElement<HTMLElement>('.modal'))
events.on('modal:closed', () => {
  modal.render({
    isOpen: false
  })
})

// Подробное отображение карточки
events.on('card-catalog:clicked', (product: IProduct) => {
  const preview = new CardPreview(cloneTemplate<HTMLElement>('#card-preview'), { onClick() {
    events.emit('card-preview:add-clicked', preview)
  }})

  modal.render({
    content: preview.render({
      title: product.title,
      price: product.price,
      image: `${CDN_URL}${product.image}`,
      category: product.category as keyof typeof categoryMap,
      text: product.description,
    }),
    isOpen: true
  })
})