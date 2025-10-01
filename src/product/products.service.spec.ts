import { Test, TestingModule } from '@nestjs/testing';
import { ProductService } from './product.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from './product.entity';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

describe('ProductService', () => {
  let service: ProductService;
  let repository: Repository<Product>;

  const mockProductRepository = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(product => Promise.resolve({ id: 'uuid', ...product })),
    findOneBy: jest.fn().mockImplementation(({ id }) => {
      if (id === 'existing-uuid') {
        return Promise.resolve({ id: 'existing-uuid', name: 'Test Product', qty: 10, price: 100 });
      }
      return Promise.resolve(null);
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
    repository = module.get<Repository<Product>>(getRepositoryToken(Product));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should find and return a product by ID', async () => {
      const id = 'existing-uuid';
      await expect(service.findOne(id)).resolves.toEqual({
        id: 'existing-uuid',
        name: 'Test Product',
        qty: 10,
        price: 100,
      });
      expect(repository.findOneBy).toHaveBeenCalledWith({ id });
    });

    it('should throw NotFoundException if product not found', async () => {
      await expect(service.findOne('non-existing-uuid')).rejects.toThrow(NotFoundException);
    });
  });
});