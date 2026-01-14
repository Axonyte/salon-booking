import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { BranchesService } from '../branches/branches.service';
import { ServicesService } from '../services/services.service';
import { BookingsService } from '../bookings/bookings.service';
import { PaymentsService } from '../payments/payments.service';
import { PackagesService } from '../packages/packages.service';
import { AdminRole, AdminPermission } from '../../common/decorators/user-type.decorator';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class SeedingService {
    private readonly logger = new Logger(SeedingService.name);
    private readonly customerServiceUrl: string;
    private readonly barberServiceUrl: string;

    constructor(
        private readonly usersService: UsersService,
        private readonly branchesService: BranchesService,
        private readonly servicesService: ServicesService,
        private readonly bookingsService: BookingsService,
        private readonly paymentsService: PaymentsService,
        private readonly packagesService: PackagesService,
        private readonly configService: ConfigService,
    ) {
        const salonServiceUrl = this.configService.get<string>('SALON_SERVICE_URL');
        this.customerServiceUrl = salonServiceUrl || 'http://localhost:3003';
        this.barberServiceUrl = salonServiceUrl || 'http://localhost:3003';
    }

    async seed() {
        this.logger.log('🚀 Starting Custom Seeding Process...');

        // 0. Clear Database
        await this.clearDatabase();

        // 1. Create Super Admin
        const superAdmin = await this.usersService.create({
            name: 'Super Admin',
            email: 'superadmin@salon.com',
            password: 'password123',
            role: AdminRole.SUPER_ADMIN,
            permissions: Object.values(AdminPermission),
        });
        this.logger.log('✅ Super Admin created.');

        // 2. Create Global Services
        const globalServicesData = [
            { name: 'Classic Haircut', description: 'Basic professional haircut', price: 25, duration: '30 mins', isGlobal: true },
            { name: 'Beard Trim', description: 'Sculpting and trimming', price: 15, duration: '15 mins', isGlobal: true },
        ];

        const globalServices: any[] = [];
        for (const data of globalServicesData) {
            const service = await this.servicesService.create(data);
            globalServices.push(service);
            this.logger.log(`✅ Global Service "${data.name}" created.`);
        }

        // 3. Define 2 Branches
        const branchesData = [
            {
                name: 'Elite Salon - Downtown',
                address: '123 Downtown St, Dubai',
                phone: '+971 4 555 1001',
                workingHours: [
                    { day: 'Monday', open: '09:00 AM', close: '10:00 PM', closed: false },
                    { day: 'Tuesday', open: '09:00 AM', close: '10:00 PM', closed: false },
                    { day: 'Wednesday', open: '09:00 AM', close: '10:00 PM', closed: false },
                    { day: 'Thursday', open: '09:00 AM', close: '11:00 PM', closed: false },
                    { day: 'Friday', open: '01:00 PM', close: '11:00 PM', closed: false },
                    { day: 'Saturday', open: '09:00 AM', close: '11:00 PM', closed: false },
                    { day: 'Sunday', open: '09:00 AM', close: '09:00 PM', closed: false },
                ]
            },
            {
                name: 'Elite Salon - Westside',
                address: '456 Westside Rd, Dubai',
                phone: '+971 4 555 2002',
                workingHours: [
                    { day: 'Monday', open: '10:00 AM', close: '08:00 PM', closed: false },
                    { day: 'Tuesday', open: '10:00 AM', close: '08:00 PM', closed: false },
                    { day: 'Wednesday', open: '10:00 AM', close: '08:00 PM', closed: false },
                    { day: 'Thursday', open: '10:00 AM', close: '10:00 PM', closed: false },
                    { day: 'Friday', open: '02:00 PM', close: '10:00 PM', closed: false },
                    { day: 'Saturday', open: '10:00 AM', close: '10:00 PM', closed: false },
                    { day: 'Sunday', open: '10:00 AM', close: '06:00 PM', closed: true },
                ]
            },
        ];

        // 4. Create Customers via customer-service
        const customersData = [
            { name: 'John Doe', email: 'john@example.com', password: 'password123', phone: '+971 50 123 4567' },
            { name: 'Sarah Smith', email: 'sarah@example.com', password: 'password123', phone: '+971 50 234 5678' },
            { name: 'Michael Brown', email: 'michael@example.com', password: 'password123', phone: '+971 50 345 6789' },
            { name: 'Emily Davis', email: 'emily@example.com', password: 'password123', phone: '+971 50 456 7890' },
            { name: 'David Wilson', email: 'david@example.com', password: 'password123', phone: '+971 50 567 8901' },
        ];

        const customers: any[] = [];
        for (const cData of customersData) {
            try {
                const response = await axios.post(`${this.customerServiceUrl}/customers`, {
                    ...cData,
                    isActive: true,
                    authProviders: [{
                        provider: 'local',
                        email: cData.email
                    }]
                });
                customers.push(response.data);
                this.logger.log(`✅ Customer "${cData.name}" created via customer-service.`);
            } catch (error) {
                this.logger.warn(`⚠️ Could not create customer "${cData.name}" - customer-service may not be running.`);
            }
        }

        let barberIdx = 1;
        for (let i = 0; i < branchesData.length; i++) {
            const branch = await this.branchesService.create(branchesData[i]);
            const branchId = branch.id.toString();
            this.logger.log(`✅ Branch "${branch.name}" created.`);

            // Create Branch Admin
            await this.usersService.create({
                name: `Admin ${i + 1}`,
                email: `admin${i + 1}@salon.com`,
                password: 'password123',
                role: AdminRole.BRANCH_ADMIN,
                branchId: branchId
            });
            this.logger.log(`✅ Admin ${i + 1} for ${branch.name} created.`);

            // Create 3 Barbers per branch via barber-service
            const branchBarbers: any[] = [];
            const barberNames = i === 0 ? ['Ahmed', 'Sajid', 'Yousaf'] : ['Marco', 'Giovanni', 'Antonio'];

            for (let j = 0; j < 3; j++) {
                const bName = barberNames[j];
                const bEmail = `${bName.toLowerCase()}${i}@salon.com`;
                try {
                    const response = await axios.post(`${this.barberServiceUrl}/barbers`, {
                        name: bName,
                        email: bEmail,
                        password: 'password123',
                        phone: `+971 55 900${barberIdx}`,
                        branchId: branchId,
                        specialization: j === 0 ? 'Master Barber' : 'Senior Stylist',
                        services: globalServices.map(s => s.id.toString()),
                        status: 'active'
                    });
                    branchBarbers.push(response.data);
                    this.logger.log(`✅ Barber "${bName}" created at ${branch.name}.`);
                } catch (error) {
                    this.logger.warn(`⚠️ Could not create barber "${bName}" - barber-service may not be running.`);
                }
                barberIdx++;
            }

            // Create Bookings with variety
            if (customers.length > 0 && branchBarbers.length > 0) {
                for (let k = 0; k < customers.length; k++) {
                    const customer = customers[k];
                    const barber = branchBarbers[k % branchBarbers.length];
                    const service = globalServices[k % globalServices.length];

                    const bookingDate = new Date();
                    bookingDate.setDate(bookingDate.getDate() - (k % 5)); // Some past, some today
                    bookingDate.setHours(10 + (k % 8), 0, 0, 0);

                    const booking = await this.bookingsService.create({
                        customerId: customer.id.toString(),
                        branchId: branchId.toString(),
                        barberId: barber.id.toString(),
                        services: [{
                            serviceId: service.id.toString(),
                            name: service.name,
                            price: service.price,
                            durationMinutes: 30
                        }],
                        bookingDate: bookingDate.toISOString(),
                        startTime: this.formatTime(bookingDate),
                        endTime: this.formatTime(new Date(bookingDate.getTime() + 30 * 60000)),
                        totalDuration: 30,
                        notes: `Professional service for ${customer.name}`
                    });

                    if (booking.status === 'completed') {
                        await this.paymentsService.create({
                            bookingId: booking.id,
                            customerId: booking.customerId,
                            amount: service.price,
                            status: 'completed',
                            method: k % 2 === 0 ? 'card' : 'cash',
                            notes: 'Payment settled'
                        });
                    }
                    this.logger.log(`✅ Booking [${booking.status}] created for ${customer.name} at ${branch.name}.`);
                }
            }
        }

        this.logger.log('🏁 Custom Seeding Process Completed Successfully.');
    }

    private formatTime(date: Date) {
        let hours = date.getHours();
        const minutes = date.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${hours}:${minutes < 10 ? '0' + minutes : minutes} ${ampm}`;
    }

    async clearDatabase() {
        this.logger.log('🧹 Clearing local database collections...');

        if (this.packagesService) {
            await this.packagesService.deleteAll();
        }
        await this.paymentsService.deleteAll();
        await this.bookingsService.deleteAll();
        await this.servicesService.deleteAll();
        await this.branchesService.deleteAll();
        await this.usersService.deleteAll();

        // Clear remote services
        try {
            await axios.delete(`${this.customerServiceUrl}/customers`);
            this.logger.log('✅ Customer-service data cleared.');
        } catch (error) {
            this.logger.warn('⚠️ Could not clear customer-service data.');
        }

        try {
            await axios.delete(`${this.barberServiceUrl}/barbers`);
            this.logger.log('✅ Barber-service data cleared.');
        } catch (error) {
            this.logger.warn('⚠️ Could not clear barber-service data.');
        }

        this.logger.log('✅ Database cleared successfully.');
    }
}
