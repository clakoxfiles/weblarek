import { IProduct } from '../../types/index'
import { IEvents } from '../base/Events'

export class Products {
  private _allProducts: IProduct[] = []
  private _inspectedProduct: IProduct | null = null

  constructor(protected events: IEvents) {}

  set allProducts(productsArray: IProduct[]) {
    this._allProducts = productsArray
    this.events.emit('products:changed')
  }

  get allProducts(): IProduct[] {
    return [...this._allProducts]
  }

  set inspectedProduct(product: IProduct | null) {
    this._inspectedProduct = product
    this.events.emit('product:inspected')
  }

  get inspectedProduct(): IProduct | null {
    return this._inspectedProduct
  }

  getProductById(id: string): IProduct | undefined {
    const product = this._allProducts.find(item => item.id === id)
    return product
  }
}