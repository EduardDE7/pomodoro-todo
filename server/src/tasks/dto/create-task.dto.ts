import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsBoolean,
} from 'class-validator';

export class CreateTaskDto {
  @IsInt()
  @IsNotEmpty()
  userId: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  isFocused?: boolean;

  @IsInt()
  @IsNotEmpty()
  position: number;

  @IsBoolean()
  @IsOptional()
  isGuest?: boolean;

  @IsInt()
  @IsOptional()
  totalTimeMs?: number;
}
