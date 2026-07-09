import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { GraphService } from './graph.service';

@ApiTags('graph')
@Controller('graph')
export class GraphController {
  constructor(private readonly graph: GraphService) {}

  @Get('discover')
  @ApiOperation({
    summary: 'Descobre Site ID e Drive ID do SharePoint/Teams para configurar o .env',
    description:
      'Passe a URL do site do SharePoint (ex: https://empresa.sharepoint.com/sites/NomeDoTime) e retorna GRAPH_SITE_ID, GRAPH_DRIVE_ID e as pastas disponíveis.',
  })
  @ApiQuery({ name: 'siteUrl', description: 'URL do site SharePoint do Teams', example: 'https://empresa.sharepoint.com/sites/NomeDoTime' })
  async discover(@Query('siteUrl') siteUrl: string) {
    const encodedUrl = encodeURIComponent(siteUrl);
    const site = await this.graph.get<{ id: string; displayName: string; webUrl: string }>(
      `/sites/${encodedUrl}`,
    );

    const drives = await this.graph.get<{ value: { id: string; name: string; driveType: string }[] }>(
      `/sites/${site.id}/drives`,
    );

    return {
      message: 'Copie os valores abaixo para o seu .env',
      GRAPH_SITE_ID: site.id,
      site: { name: site.displayName, url: site.webUrl },
      drives: drives.value.map((d) => ({
        GRAPH_DRIVE_ID: d.id,
        name: d.name,
        type: d.driveType,
      })),
    };
  }

  @Get('folders')
  @ApiOperation({ summary: 'Lista as pastas dentro do caminho configurado (GRAPH_FOLDER_PATH)' })
  @ApiQuery({ name: 'siteId', description: 'GRAPH_SITE_ID' })
  @ApiQuery({ name: 'driveId', description: 'GRAPH_DRIVE_ID' })
  @ApiQuery({ name: 'folderPath', description: 'Caminho da pasta (ex: General)', required: false })
  async listFolders(
    @Query('siteId') siteId: string,
    @Query('driveId') driveId: string,
    @Query('folderPath') folderPath = 'General',
  ) {
    const encoded = folderPath.split('/').map(encodeURIComponent).join('/');
    const { value: items } = await this.graph.get<{
      value: { id: string; name: string; folder?: object; file?: object }[];
    }>(`/sites/${siteId}/drives/${driveId}/root:/${encoded}:/children`);

    return items.map((item) => ({
      name: item.name,
      type: item.folder ? 'pasta' : 'arquivo',
      id: item.id,
    }));
  }
}
