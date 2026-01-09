import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CustomersService } from './customers.service';

@Controller('customers')
export class CustomersController {
    constructor(private readonly customersService: CustomersService) { }

    @Get()
    async findAll(@Query() params?: any) {
        return this.customersService.findAll(params);
    }

    @Get('email/:email')
    async findByEmail(@Param('email') email: string) {
        return this.customersService.findByEmail(email);
    }

    @Get(':id')
    async findById(@Param('id') id: string) {
        return this.customersService.findById(id);
    }

    @Post()
    async create(@Body() createCustomerDto: any) {
        return this.customersService.create(createCustomerDto);
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateCustomerDto: any) {
        return this.customersService.update(id, updateCustomerDto);
    }

    @Delete(':id')
    async delete(@Param('id') id: string) {
        return this.customersService.delete(id);
    }
}
