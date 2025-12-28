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
        this.logger.log('🚀 Starting "Perfect" Seeding Process...');

        // 0. Clear Database
        await this.clearDatabase();

        // 1. Create Super Admin (Root)
        const superAdminEmail = 'superadmin@salon.com';
        let superAdmin = await this.usersService.findByEmail(superAdminEmail);
        if (!superAdmin) {
            superAdmin = await this.usersService.create({
                name: 'Super Admin',
                email: superAdminEmail,
                password: 'password123',
                role: UserRole.SUPER_ADMIN,
            });
            this.logger.log('✅ Super Admin created.');
        }

        // 2. Create Global Services (Simulated Super Admin Action)
        const globalServicesData = [
            { name: 'Classic Haircut', description: 'Basic professional haircut', price: 25, duration: '30 mins', isGlobal: true },
            { name: 'Beard Trim', description: 'Sculpting and trimming', price: 15, duration: '15 mins', isGlobal: true },
            { name: 'Full Grooming', description: 'Haircut + Beard + Wash', price: 45, duration: '60 mins', isGlobal: true },
        ];

        const globalServices: any[] = [];
        for (const data of globalServicesData) {
            let service = (await this.servicesService.findAllForBranch(null)).find(s => s.name === data.name && s.isGlobal);
            if (!service) {
                service = await this.servicesService.create(data);
                this.logger.log(`✅ Global Service "${data.name}" created.`);
            }
            globalServices.push(service);
        }

        // 3. Create Branches
        const branchesInfo = [
            {
                name: 'The Premium Cut - Downtown',
                address: '789 Broadway Ave, Downtown, Dubai',
                phone: '+971 4 555 1001',
                mapsUrl: 'https://maps.google.com/?q=Dubai+Mall',
                isOpen: true,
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
                name: 'Urban Styles - Westside',
                address: '123 Sunset Blvd, Westside, Dubai',
                phone: '+971 4 555 2002',
                mapsUrl: 'https://maps.google.com/?q=Palm+Jumeirah',
                isOpen: true,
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

        for (let i = 0; i < branchesInfo.length; i++) {
            const branchInfo = branchesInfo[i];
            let branch = (await this.branchesService.findAll()).find(b => b.name === branchInfo.name);
            if (!branch) {
                branch = await this.branchesService.create(branchInfo);
                this.logger.log(`✅ Branch "${branchInfo.name}" created with working hours.`);
            }

            const branchId = (branch as any)._id.toString();

            // 4. Create Branch Admin and Link to Branch
            const adminEmail = `admin${i + 1}@salon.com`;
            let admin = await this.usersService.findByEmail(adminEmail);
            if (!admin) {
                admin = await this.usersService.create({
                    name: `${branchInfo.name} Admin`,
                    email: adminEmail,
                    password: 'password123',
                    role: UserRole.BRANCH_ADMIN,
                    branchId: branchId
                });
                this.logger.log(`✅ Admin for "${branchInfo.name}" created.`);
            }

            // 5. Create Branch-Specific Services (Simulated Branch Admin Action)
            const branchServiceData = branchInfo.name.toLowerCase().includes('downtown')
                ? [{ name: 'Downtown Luxury Facial', description: 'Premium facial treatment', price: 60, duration: '45 mins', isGlobal: false, branchId }]
                : [{ name: 'Westside Skate Fade', description: 'Edgy modern fade', price: 30, duration: '30 mins', isGlobal: false, branchId }];

            const branchServices: any[] = [];
            for (const sData of branchServiceData) {
                let s = (await this.servicesService.findAllForBranch(branchId)).find(svc => svc.name === sData.name && !svc.isGlobal);
                if (!s) {
                    s = await this.servicesService.create(sData);
                    this.logger.log(`✅ Branch Service "${sData.name}" created.`);
                }
                branchServices.push(s);
            }

            // 6. Create Barbers for this branch
            const allLinkableServices = [...globalServices, ...branchServices].map(s => s._id.toString());
            const barberNames = branchInfo.name.toLowerCase().includes('downtown')
                ? ['John Doe', 'Alex Reed']
                : ['Mike Stylos', 'Sam Sharp'];

            for (const bName of barberNames) {
                const bEmail = `${bName.toLowerCase().replace(' ', '.')}@salon.com`;
                let barber = (await this.barbersService.findByBranch(branchId)).find(b => b.email === bEmail);
                if (!barber) {
                    await this.barbersService.create({
                        name: bName,
                        email: bEmail,
                        password: 'password123',
                        phone: '555-9999',
                        specialization: 'Master Barber',
                        branchId: branchId,
                        bio: `Expert barber at ${branchInfo.name}`,
                        experience: '5+ years',
                        services: allLinkableServices,
                        status: 'active'
                    });
                    this.logger.log(`✅ Barber "${bName}" created at ${branchInfo.name}.`);
                }
            }
        }

        // 7. Create Test Customer
        const customerEmail = 'customer@example.com';
        let customer = await this.customersService.findByEmail(customerEmail);
        if (!customer) {
            customer = await this.customersService.create({
                name: 'Test Customer',
                email: customerEmail,
                password: 'password123',
                phone: '555-0000',
            });
            this.logger.log('✅ Test Customer created.');
        }

        // 8. Create Demo Customer for constant testing
        const demoCustomerEmail = 'demo@customer.com';
        let demoCustomer = await this.customersService.findByEmail(demoCustomerEmail);
        if (!demoCustomer) {
            await this.customersService.create({
                name: 'Demo Customer',
                email: demoCustomerEmail,
                password: 'password123',
                phone: '555-1111',
            });
            this.logger.log('✅ Demo Customer created.');
        }

        // 9. Create Bookings for Dec 27, 28, 29 for test
        const dates = ['2025-12-27', '2025-12-28', '2025-12-29'];
        const branches = await this.branchesService.findAll();

        for (const branch of branches) {
            const branchId = (branch as any)._id.toString();
            const branchBarbers = await this.barbersService.findByBranch(branchId);
            const branchServices = await this.servicesService.findAllForBranch(branchId);

            if (branchBarbers.length > 0 && branchServices.length > 0) {
                for (const dateStr of dates) {
                    const bookingDate = new Date(dateStr);
                    // Create one booking per barber on each date
                    for (let j = 0; j < Math.min(branchBarbers.length, 2); j++) {
                        const barber = branchBarbers[j];
                        const service = branchServices[0];

                        const startHours = 10 + j;
                        const startTime = `${startHours}:00 AM`;
                        const endTime = `${startHours}:30 AM`;

                        const booking = await this.bookingsService.create({
                            customer_id: (demoCustomer as any)?._id || (customer as any)._id,
                            branch_id: branchId,
                            barber_id: (barber as any)._id,
                            services: [{
                                service_id: (service as any)._id,
                                name: service.name,
                                price: service.price,
                                duration_minutes: 30
                            }],
                            booking_date: bookingDate,
                            start_time: startTime,
                            end_time: endTime,
                            total_duration: 30,
                            booking_status: 'confirmed',
                            notes: `Seeded booking for ${dateStr}`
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

                        // Link payment
                        await this.bookingsService.bookingsRepository.update({ _id: booking._id.toString() }, { payment_id: payment._id });
                    }
                }
            }
        }

        this.logger.log('🏁 Seeding Process Completed Perfectly.');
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
