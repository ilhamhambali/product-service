import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productRepository.findOneBy({ id });
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async reduceStock(productId: string, quantity: number): Promise<void> {
    const product = await this.findOne(productId);
    if (product.qty < quantity) {
      console.error(`Not enough stock for product ${productId}`);
      return;
    }
    product.qty -= quantity;
    await this.productRepository.save(product);
    console.log(
      `Stock reduced for product ${productId}. New quantity: ${product.qty}`,
    );
  }
}
