import { Injectable, Logger } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { BranchesService } from '../branches/branches.service';
import { ServicesService } from '../services/services.service';
import { BarbersService } from '../barbers/barbers.service';
import { CustomersService } from '../customers/customers.service';
import { BookingsService } from '../bookings/bookings.service';
import { PaymentsService } from '../payments/payments.service';
import { UserRole } from '../users/schemas/user.schema';

@Injectable()
export class SeedingService {
    private readonly logger = new Logger(SeedingService.name);

    constructor(
        private readonly usersService: UsersService,
        private readonly branchesService: BranchesService,
        private readonly servicesService: ServicesService,
        private readonly barbersService: BarbersService,
        private readonly customersService: CustomersService,
        private readonly bookingsService: BookingsService,
        private readonly paymentsService: PaymentsService,
    ) { }

    async seed() {
        this.logger.log('🚀 Starting Custom Seeding Process...');

        // 0. Clear Database
        await this.clearDatabase();

        // 1. Create Super Admin
        const superAdmin = await this.usersService.create({
            name: 'Super Admin',
            email: 'superadmin@salon.com',
            password: 'password123',
            role: UserRole.SUPER_ADMIN,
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

        // 4. Create Customers
        const customersData = [
            { name: 'Customer One', email: 'customer1@salon.com', password: 'password123', phone: '555-0001' },
            { name: 'Customer Two', email: 'customer2@salon.com', password: 'password123', phone: '555-0002' },
        ];

        const customers: any[] = [];
        for (const cData of customersData) {
            const customer = await this.customersService.create(cData);
            customers.push(customer);
            this.logger.log(`✅ Customer "${cData.name}" created.`);
        }

        let barberIdx = 1;
        for (let i = 0; i < branchesData.length; i++) {
            const branch = await this.branchesService.create(branchesData[i]);
            const branchId = (branch as any)._id.toString();
            this.logger.log(`✅ Branch "${branch.name}" created.`);

            // Create Branch Admin
            await this.usersService.create({
                name: `Admin ${i + 1}`,
                email: `admin${i + 1}@salon.com`,
                password: 'password123',
                role: UserRole.BRANCH_ADMIN,
                branchId: branchId
            });
            this.logger.log(`✅ Admin ${i + 1} for ${branch.name} created.`);

            // Create 2 Barbers per branch
            const branchBarbers: any[] = [];
            for (let j = 0; j < 2; j++) {
                const bName = `Barber ${barberIdx}`;
                const bEmail = `barber${barberIdx}@salon.com`;
                const barber = await this.barbersService.create({
                    name: bName,
                    email: bEmail,
                    password: 'password123',
                    phone: `555-900${barberIdx}`,
                    branchId: branchId,
                    specialization: 'Master Barber',
                    services: globalServices.map(s => s._id.toString()),
                    status: 'active'
                });
                branchBarbers.push(barber);
                this.logger.log(`✅ Barber ${barberIdx} created at ${branch.name}.`);
                barberIdx++;
            }

            // Create Bookings: each customer gets one booking in this branch
            for (let k = 0; k < customers.length; k++) {
                const customer = customers[k];
                const barber = branchBarbers[k % 2]; // Give Customer 1 to Barber 1, Customer 2 to Barber 2
                const service = globalServices[0];

                const bookingDate = new Date();
                bookingDate.setDate(bookingDate.getDate() + 1); // Tomorrow
                bookingDate.setHours(0, 0, 0, 0);

                const booking = await this.bookingsService.create({
                    customer_id: (customer as any)._id,
                    branch_id: branchId,
                    barber_id: (barber as any)._id,
                    services: [{
                        service_id: (service as any)._id,
                        name: service.name,
                        price: service.price,
                        duration_minutes: 30
                    }],
                    booking_date: bookingDate,
                    start_time: k === 0 ? '10:00 AM' : '11:00 AM',
                    end_time: k === 0 ? '10:30 AM' : '11:30 AM',
                    total_duration: 30,
                    booking_status: 'confirmed',
                    notes: `Seeded booking for ${customer.name} at ${branch.name}`
                });

                // Create Payment
                const payment = await this.paymentsService.create({
                    booking_id: booking._id,
                    customer_id: booking.customer_id,
                    amount: service.price,
                    status: 'completed',
                    method: 'cash',
                    notes: 'Seeded payment'
                });

                // Link payment to booking
                await this.bookingsService.bookingsRepository.update({ _id: booking._id.toString() }, { payment_id: payment._id });
                this.logger.log(`✅ Booking created for ${customer.name} at ${branch.name}.`);
            }
        }

        this.logger.log('🏁 Custom Seeding Process Completed Successfully.');
    }

    async clearDatabase() {
        this.logger.log('🧹 Clearing all database collections...');

        await this.paymentsService.deleteAll();
        await this.bookingsService.deleteAll();
        await this.barbersService.deleteAll();
        await this.customersService.deleteAll();
        await this.servicesService.deleteAll();
        await this.branchesService.deleteAll();
        await this.usersService.deleteAll();

        this.logger.log('✅ Database cleared successfully.');
    }
}
