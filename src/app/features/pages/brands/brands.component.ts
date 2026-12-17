import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service';
import { Brand } from '../../../shared/interfaces/api';
import { PageHeaderComponent } from '../../../shared/components/ui/page-header/page-header.component';
import { PaginationComponent } from '../../../shared/components/ui/pagination/pagination.component';

@Component({
  selector: 'app-brands',
  imports: [RouterLink, PageHeaderComponent, PaginationComponent],
  templateUrl: './brands.component.html',
  styleUrl: './brands.component.scss',
})
export class BrandsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  brands = signal<Brand[]>([]);
  page = signal(1);
  pages = signal(1);
  isLoading = signal(true);

  ngOnInit(): void {
    this.load(1);
  }

  load(page: number): void {
    this.isLoading.set(true);
    this.page.set(page);
    this.catalog.getBrands(page, 30).subscribe({
      next: (res) => {
        this.brands.set(res.data);
        this.pages.set(res.metadata.numberOfPages || 1);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  goToPage(page: number): void {
    this.load(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
