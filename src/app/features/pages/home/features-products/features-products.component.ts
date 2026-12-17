import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../../core/services/catalog.service';
import { Product } from '../../../../shared/interfaces/api';
import { ProductCardComponent } from '../../../../shared/components/ui/product-card/product-card.component';
import { ProductSkeletonComponent } from '../../../../shared/components/ui/product-skeleton/product-skeleton.component';

@Component({
  selector: 'app-features-products',
  imports: [ProductCardComponent, ProductSkeletonComponent, RouterLink],
  templateUrl: './features-products.component.html',
  styleUrl: './features-products.component.scss',
})
export class FeaturesProductsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  products = signal<Product[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.catalog.getProducts({ limit: 20 }).subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }
}
