import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CategoryService } from './services/category';
import { ProductService } from './services/product';

const BASKET_URL = 'https://restaurant.stepprojects.ge/api/Baskets';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit {
  categories: any[] = [];
  products: any[] = [];
  cart: any[] = [];
  showCart: boolean = false;
  spicinessValue: number = 0;

  constructor(
    private categoryService: CategoryService,
    private productService: ProductService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe((res: any) => {
      this.categories = res;
    });
    this.getProductsByCategory(null);
  }

  getProductsByCategory(categoryId: number | null): void {
    let url = `${BASKET_URL.replace('/Baskets', '')}/Products/GetAll`;
    if (categoryId !== null) {
      url = `${BASKET_URL.replace('/Baskets', '')}/Products/GetFiltered?categoryId=${categoryId}`;
    }
    this.productService.getProductsCustomUrl(url).subscribe((res: any) => {
      this.products = res;
    });
    this.showCart = false;
  }

  // კალათაში დამატება
  addToCart(product: any): void {
    const body = { productId: product.id, quantity: 1 };
    this.http.post(`${BASKET_URL}/AddToBasket`, body).subscribe({
      next: () => this._addLocally(product),
      error: () => this._addLocally(product)
    });
  }

  private _addLocally(product: any): void {
    const existing = this.cart.find(i => i.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({ ...product, quantity: 1 });
    }
  }

  // რაოდენობის გაზრდა — API call
  increaseQty(index: number): void {
    const item = this.cart[index];
    const body = { productId: item.id, quantity: 1 };
    this.http.post(`${BASKET_URL}/AddToBasket`, body).subscribe({
      next: () => item.quantity += 1,
      error: () => item.quantity += 1
    });
  }

  // რაოდენობის შემცირება — API call
  decreaseQty(index: number): void {
    const item = this.cart[index];
    if (item.quantity > 1) {
      const body = { productId: item.id, quantity: 1 };
      this.http.post(`${BASKET_URL}/DecreaseQuantity`, body).subscribe({
        next: () => item.quantity -= 1,
        error: () => item.quantity -= 1
      });
    } else {
      this.removeFromCart(index);
    }
  }

  // კალათიდან წაშლა — API call
  removeFromCart(index: number): void {
    const item = this.cart[index];
    this.http.delete(`${BASKET_URL}/RemoveFromBasket/${item.id}`).subscribe({
      next: () => this.cart.splice(index, 1),
      error: () => this.cart.splice(index, 1)
    });
  }

  getItemTotal(item: any): number {
    return item.price * item.quantity;
  }

  getTotalPrice(): number {
    return this.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getTotalItems(): number {
    return this.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  applyFilter(): void {
    const url = `${BASKET_URL.replace('/Baskets', '')}/Products/GetFiltered?spiciness=${this.spicinessValue}`;
    this.productService.getProductsCustomUrl(url).subscribe((res: any) => {
      this.products = res;
    });
  }
}