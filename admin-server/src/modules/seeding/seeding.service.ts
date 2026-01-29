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
import * as fs from 'fs';
import * as path from 'path';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const FormData = require('form-data');

@Injectable()
export class SeedingService {
    private readonly logger = new Logger(SeedingService.name);
    private readonly salonServiceUrl: string;

    constructor(
        private readonly usersService: UsersService,
        private readonly branchesService: BranchesService,
        private readonly servicesService: ServicesService,
        private readonly bookingsService: BookingsService,
        private readonly paymentsService: PaymentsService,
        private readonly packagesService: PackagesService,
        private readonly configService: ConfigService,
    ) {
        this.salonServiceUrl = this.configService.get<string>('SALON_SERVICE_URL') || 'http://localhost:3003';
    }

    async seed() {
        this.logger.log('🚀 Starting Custom Seeding Process...');

        // 0. Clear Database
        await this.clearDatabase();

        // 1. Create Super Admin
        await this.usersService.create({
            name: 'Super Admin',
            email: 'superadmin@salon.com',
            password: 'password123',
            role: AdminRole.SUPER_ADMIN,
            permissions: Object.values(AdminPermission),
        });
        this.logger.log('✅ Super Admin created.');

        // 2. Create Global Services (duration is in minutes as number)
        const globalServicesData = [
            { name: 'Classic Haircut', description: 'Basic professional haircut', price: 25, duration: 30, isGlobal: true, isActive: true },
            { name: 'Beard Trim', description: 'Sculpting and trimming', price: 15, duration: 15, isGlobal: true, isActive: true },
            { name: 'Hair Coloring', description: 'Professional hair coloring service', price: 80, duration: 60, isGlobal: true, isActive: true },
            { name: 'Shave', description: 'Traditional hot towel shave', price: 20, duration: 20, isGlobal: true, isActive: true },
        ];

        const globalServices: any[] = [];
        for (const data of globalServicesData) {
            const service = await this.servicesService.create(data);
            globalServices.push(service);
            this.logger.log(`✅ Global Service "${data.name}" created.`);
        }

        // 3. Create Global Packages
        const globalPackagesData = [
            {
                name: 'Gentleman\'s Package',
                description: 'Complete grooming: haircut + beard trim + shave',
                price: 50,
                services: globalServices.filter(s => ['Classic Haircut', 'Beard Trim', 'Shave'].includes(s.name)).map(s => s.id),
                isGlobal: true,
                isActive: true
            },
            {
                name: 'Premium Package',
                description: 'Full makeover: haircut + coloring + beard trim',
                price: 100,
                services: globalServices.filter(s => ['Classic Haircut', 'Hair Coloring', 'Beard Trim'].includes(s.name)).map(s => s.id),
                isGlobal: true,
                isActive: true
            },
        ];

        const globalPackages: any[] = [];
        for (const data of globalPackagesData) {
            const pkg = await this.packagesService.create(data);
            globalPackages.push(pkg);
            this.logger.log(`✅ Global Package "${data.name}" created.`);
        }

        // 4. Upload demo images to R2 storage
        const galleryImages = ['image-1.png', 'image-2.jpg', 'image-3.jpg'];
        const uploadedImageKeys = await this.uploadDemoImages(galleryImages);
        this.logger.log(`✅ Uploaded ${uploadedImageKeys.length} demo images to R2.`);

        const branchesData = [
            {
                name: 'Elite Salon - Downtown',
                address: '123 Downtown St, Dubai',
                phone: '+971 4 555 1001',
                mapsUrl: 'https://maps.google.com/?q=downtown+dubai',
                isOpen: true,
                isActive: true,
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
                mapsUrl: 'https://maps.google.com/?q=westside+dubai',
                isOpen: true,
                isActive: true,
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

        // 5. Create Customers via salon-service
        const customersData = [
            { name: 'John Doe', email: 'john@example.com', password: 'password123', phone: '+971 50 123 4567', avatar: null },
            { name: 'Sarah Smith', email: 'sarah@example.com', password: 'password123', phone: '+971 50 234 5678', avatar: null },
            { name: 'Michael Brown', email: 'michael@example.com', password: 'password123', phone: '+971 50 345 6789', avatar: null },
            { name: 'Emily Davis', email: 'emily@example.com', password: 'password123', phone: '+971 50 456 7890', avatar: null },
            { name: 'David Wilson', email: 'david@example.com', password: 'password123', phone: '+971 50 567 8901', avatar: null },
        ];

        const customers: any[] = [];
        for (const cData of customersData) {
            try {
                const response = await axios.post(`${this.salonServiceUrl}/customers`, {
                    ...cData,
                    isActive: true,
                    authProviders: [{
                        provider: 'local',
                        email: cData.email
                    }]
                });
                customers.push(response.data);
                this.logger.log(`✅ Customer "${cData.name}" created.`);
            } catch (error) {
                this.logger.warn(`⚠️ Could not create customer "${cData.name}" - salon-service may not be running.`);
            }
        }

        // 6. Barber data with all schema fields
        const barbersByBranch = [
            [
                { name: 'Ahmed', email: 'ahmed@salon.com', specialization: 'Master Barber', bio: 'Expert barber with 10+ years experience in classic and modern cuts.', experience: '10 years' },
                { name: 'Sajid', email: 'sajid@salon.com', specialization: 'Senior Stylist', bio: 'Specializes in beard styling and grooming.', experience: '7 years' },
                { name: 'Yousaf', email: 'yousaf@salon.com', specialization: 'Hair Colorist', bio: 'Creative colorist passionate about transformations.', experience: '5 years' },
            ],
            [
                { name: 'Marco', email: 'marco@salon.com', specialization: 'Master Barber', bio: 'Italian-trained barber bringing European precision.', experience: '12 years' },
                { name: 'Giovanni', email: 'giovanni@salon.com', specialization: 'Senior Stylist', bio: 'Expert in classic gentleman cuts and styling.', experience: '8 years' },
                { name: 'Antonio', email: 'antonio@salon.com', specialization: 'Fade Specialist', bio: 'Modern fade expert with artistic flair.', experience: '6 years' },
            ],
        ];

        // Default working hours for barbers
        const barberWorkingHours = {
            Monday: { open: '09:00 AM', close: '06:00 PM', closed: false },
            Tuesday: { open: '09:00 AM', close: '06:00 PM', closed: false },
            Wednesday: { open: '09:00 AM', close: '06:00 PM', closed: false },
            Thursday: { open: '09:00 AM', close: '06:00 PM', closed: false },
            Friday: { open: '01:00 PM', close: '06:00 PM', closed: false },
            Saturday: { open: '09:00 AM', close: '06:00 PM', closed: false },
            Sunday: { open: '09:00 AM', close: '06:00 PM', closed: true },
        };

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

            // Create 3 Barbers per branch via salon-service
            const branchBarbers: any[] = [];
            const barbersForBranch = barbersByBranch[i];

            for (let j = 0; j < barbersForBranch.length; j++) {
                const barberData = barbersForBranch[j];
                try {
                    const response = await axios.post(`${this.salonServiceUrl}/barbers`, {
                        name: barberData.name,
                        email: barberData.email,
                        password: 'password123',
                        phone: `+971 55 900${barberIdx}`,
                        branchId: branchId,
                        specialization: barberData.specialization,
                        bio: barberData.bio,
                        experience: barberData.experience,
                        services: globalServices.map(s => s.id.toString()),
                        gallery: [],
                        workingHours: barberWorkingHours,
                        status: 'active'
                    });
                    branchBarbers.push(response.data);
                    this.logger.log(`✅ Barber "${barberData.name}" created at ${branch.name}.`);

                    // Create 3 gallery items for this barber using uploaded images
                    for (let g = 0; g < uploadedImageKeys.length; g++) {
                        try {
                            await axios.post(`${this.salonServiceUrl}/gallery`, {
                                barberId: response.data.id.toString(),
                                imageKey: uploadedImageKeys[g],
                                order: g
                            });
                            this.logger.log(`✅ Gallery item ${g + 1} created for barber "${barberData.name}".`);
                        } catch (galleryError) {
                            this.logger.warn(`⚠️ Could not create gallery item for barber "${barberData.name}".`);
                        }
                    }
                } catch (error) {
                    this.logger.warn(`⚠️ Could not create barber "${barberData.name}" - salon-service may not be running.`);
                }
                barberIdx++;
            }

            // Create 3 gallery items for this branch using uploaded images
            for (let g = 0; g < uploadedImageKeys.length; g++) {
                try {
                    await axios.post(`${this.salonServiceUrl}/gallery`, {
                        branchId: branchId.toString(),
                        imageKey: uploadedImageKeys[g],
                        order: g
                    });
                    this.logger.log(`✅ Gallery item ${g + 1} created for branch "${branch.name}".`);
                } catch (galleryError) {
                    this.logger.warn(`⚠️ Could not create gallery item for branch "${branch.name}".`);
                }
            }

            // Create Bookings
            if (customers.length > 0 && branchBarbers.length > 0) {
                for (let k = 0; k < customers.length; k++) {
                    const customer = customers[k];
                    const barber = branchBarbers[k % branchBarbers.length];
                    const service = globalServices[k % globalServices.length];

                    const bookingDate = new Date();
                    bookingDate.setDate(bookingDate.getDate() - (k % 5));
                    bookingDate.setHours(10 + (k % 8), 0, 0, 0);

                    const booking = await this.bookingsService.create({
                        customerId: customer.id.toString(),
                        branchId: branchId.toString(),
                        barberId: barber.id.toString(),
                        services: [{
                            serviceId: service.id.toString(),
                            name: service.name,
                            price: service.price,
                            durationMinutes: service.duration
                        }],
                        bookingDate: bookingDate.toISOString(),
                        startTime: this.formatTime(bookingDate),
                        endTime: this.formatTime(new Date(bookingDate.getTime() + service.duration * 60000)),
                        totalDuration: service.duration,
                        notes: `Professional service for ${customer.name}`
                    });

                    this.logger.log(`✅ Booking created for ${customer.name} at ${branch.name}.`);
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

    private async uploadDemoImages(imageNames: string[]): Promise<string[]> {
        const uploadedKeys: string[] = [];
        const assetsDir = path.join(__dirname, '..', '..', '..', 'assets-demo');

        for (const imageName of imageNames) {
            const filePath = path.join(assetsDir, imageName);

            if (!fs.existsSync(filePath)) {
                this.logger.warn(`⚠️ Demo image not found: ${filePath}`);
                continue;
            }

            try {
                const fileBuffer = fs.readFileSync(filePath);
                const formData = new FormData();
                formData.append('file', fileBuffer, {
                    filename: imageName,
                    contentType: imageName.endsWith('.png') ? 'image/png' : 'image/jpeg'
                });
                formData.append('subPath', 'gallery');
                formData.append('compress', 'true');

                const response = await axios.post(
                    `${this.salonServiceUrl}/storage/upload`,
                    formData,
                    { headers: formData.getHeaders() }
                );

                if (response.data?.imageKey) {
                    uploadedKeys.push(response.data.imageKey);
                    this.logger.log(`✅ Uploaded "${imageName}" to R2 storage.`);
                }
            } catch (error) {
                this.logger.warn(`⚠️ Failed to upload "${imageName}": ${error.message}`);
            }
        }

        return uploadedKeys;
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
            await axios.delete(`${this.salonServiceUrl}/customers`);
            this.logger.log('✅ Customer data cleared.');
        } catch (error) {
            this.logger.warn('⚠️ Could not clear customer data.');
        }

        try {
            await axios.delete(`${this.salonServiceUrl}/barbers`);
            this.logger.log('✅ Barber data cleared.');
        } catch (error) {
            this.logger.warn('⚠️ Could not clear barber data.');
        }

        try {
            await axios.delete(`${this.salonServiceUrl}/gallery`);
            this.logger.log('✅ Gallery data cleared.');
        } catch (error) {
            this.logger.warn('⚠️ Could not clear gallery data.');
        }

        this.logger.log('✅ Database cleared successfully.');
    }
}
