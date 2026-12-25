import { PrismaService } from "@infra/database/prisma.service";
import { Public } from "@app/auth/decorators/public.decorator";
import { Controller, Get, NotFoundException, Param } from "@nestjs/common";

@Controller("advertisements")
export class AdvertisementsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(":placement")
  @Public()
  async find(@Param("placement") placement: string) {
    const ad = await this.prisma.advertisement.findFirst({
      where: { placement, active: true },
      select: { title: true, description: true, imageUrl: true, buttonText: true, shortLink: { select: { code: true } } },
    });
    if (!ad) throw new NotFoundException("Publicidade não encontrada.");
    return ad;
  }
}
