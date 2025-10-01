import { Controller, Get, Post, Body, Param, Inject } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { EventPattern, Payload } from '@nestjs/microservices';
import * as cacheManager from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    @Inject(CACHE_MANAGER) private cacheManager: cacheManager.Cache,
  ) {}

  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const cachedProduct = await this.cacheManager.get(`product_${id}`);
    if (cachedProduct) {
      console.log('Returning cached product');
      return cachedProduct;
    }

    console.log('Fetching product from DB');
    const product = await this.productService.findOne(id);
    await this.cacheManager.set(`product_${id}`, product, 60000); // Cache for 60 seconds
    return product;
  }

  // Mendengarkan event 'order.created' dari RabbitMQ
  @EventPattern('order.created')
  async handleOrderCreated(
    @Payload() data: { productId: string; quantity: number },
  ) {
    console.log('Received order.created event:', data);
    await this.productService.reduceStock(data.productId, data.quantity);
    // Hapus cache agar data yang diambil selanjutnya adalah data terbaru
    await this.cacheManager.del(`product_${data.productId}`);
  }
}
