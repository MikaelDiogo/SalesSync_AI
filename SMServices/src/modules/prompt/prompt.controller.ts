import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PromptService } from './prompt.service';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';

@ApiTags('Prompts')
@Controller('prompts')
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @ApiOperation({ summary: 'Cria um novo prompt de análise' })
  @ApiResponse({ status: 201, description: 'Prompt criado com sucesso' })
  @Post()
  create(@Body() dto: CreatePromptDto) {
    return this.promptService.create(dto);
  }

  @ApiOperation({ summary: 'Lista todos os prompts' })
  @ApiResponse({ status: 200, description: 'Lista de prompts' })
  @Get()
  findAll() {
    return this.promptService.findAll();
  }

  @ApiOperation({ summary: 'Busca um prompt pelo ID' })
  @ApiParam({ name: 'id', description: 'UUID do prompt' })
  @ApiResponse({ status: 200, description: 'Prompt encontrado' })
  @ApiResponse({ status: 404, description: 'Prompt não encontrado' })
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.promptService.findOne(id);
  }

  @ApiOperation({ summary: 'Atualiza um prompt' })
  @ApiParam({ name: 'id', description: 'UUID do prompt' })
  @ApiResponse({ status: 200, description: 'Prompt atualizado' })
  @ApiResponse({ status: 404, description: 'Prompt não encontrado' })
  @Put(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePromptDto) {
    return this.promptService.update(id, dto);
  }

  @ApiOperation({ summary: 'Remove um prompt' })
  @ApiParam({ name: 'id', description: 'UUID do prompt' })
  @ApiResponse({ status: 204, description: 'Prompt removido' })
  @ApiResponse({ status: 404, description: 'Prompt não encontrado' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.promptService.remove(id);
  }
}
