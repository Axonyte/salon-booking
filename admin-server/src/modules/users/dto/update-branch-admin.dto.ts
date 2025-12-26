import { PartialType } from '@nestjs/mapped-types';
import { CreateBranchAdminDto } from './create-branch-admin.dto';

export class UpdateBranchAdminDto extends PartialType(CreateBranchAdminDto) { }
