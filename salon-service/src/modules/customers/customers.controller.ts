import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/create-customer.dto';
import { Customer } from './schemas/customer.schema';

@Controller('customers')
export class CustomersController {
    constructor(private readonly customersService: CustomersService) { }

    @Post()
    async create(@Body() createCustomerDto: CreateCustomerDto): Promise<Customer> {
        return this.customersService.create(createCustomerDto);
    }

    @Get()
    async findAll(
        @Query('email') email?: string,
    ): Promise<Customer[]> {
        const filter: any = {};
        if (email) filter.email = email;
        return this.customersService.findAll(filter);
    }

    @Get('email/:email')
    async findByEmail(@Param('email') email: string): Promise<Customer | null> {
        return this.customersService.findByEmail(email);
    }

    @Get('count')
    async count(): Promise<{ count: number }> {
        const count = await this.customersService.count({});
        return { count };
    }

    @Get(':id')
    async findById(@Param('id') id: string): Promise<Customer> {
        return this.customersService.findById(id);
    }

    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateCustomerDto: UpdateCustomerDto,
    ): Promise<Customer> {
        return this.customersService.update(id, updateCustomerDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string): Promise<void> {
        return this.customersService.delete(id);
    }

    @Delete()
    async deleteAll(): Promise<void> {
        return this.customersService.deleteAll();
    }
}
