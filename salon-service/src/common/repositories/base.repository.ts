import { Document, Model, QueryOptions, PopulateOptions } from 'mongoose';

export abstract class BaseRepository<T extends Document> {
    constructor(protected readonly model: Model<T>) { }

    async create(doc: any): Promise<T> {
        const createdEntity = new this.model(doc);
        return await createdEntity.save();
    }

    async findAll(
        projection?: any,
        options?: QueryOptions,
        populate?: PopulateOptions | PopulateOptions[],
    ): Promise<T[]> {
        return await this.find({}, projection, options, populate);
    }

    async findOne(
        filter: any,
        projection?: any,
        options?: QueryOptions,
        populate?: PopulateOptions | PopulateOptions[],
    ): Promise<T | null> {
        let query = this.model.findOne(filter, projection, options);
        if (populate) {
            query = query.populate(populate);
        }
        return await query.exec();
    }

    async findById(
        id: string,
        projection?: any,
        options?: QueryOptions,
        populate?: PopulateOptions | PopulateOptions[],
    ): Promise<T | null> {
        let query = this.model.findById(id, projection, options);
        if (populate) {
            query = query.populate(populate);
        }
        return await query.exec();
    }

    async find(
        filter: any,
        projection?: any,
        options?: QueryOptions,
        populate?: PopulateOptions | PopulateOptions[],
    ): Promise<T[]> {
        let query = this.model.find(filter, projection, options);
        if (populate) {
            query = query.populate(populate);
        }
        return await query.exec();
    }

    async update(
        filter: any,
        update: any,
        options?: QueryOptions,
    ): Promise<T | null> {
        return await this.model
            .findOneAndUpdate(filter, update, { ...options, new: true })
            .exec();
    }

    async delete(filter: any): Promise<any> {
        return await this.model.deleteOne(filter).exec();
    }

    async deleteMany(filter: any): Promise<any> {
        return await this.model.deleteMany(filter).exec();
    }

    async count(filter: any): Promise<number> {
        return await this.model.countDocuments(filter).exec();
    }
}
