import { InfraModule } from "@infra/infra.module";
import { BullModule } from "@nestjs/bullmq";
import { Global, MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { SharedModule } from "@shared/shared.module";
import { AuthModule as BetterAuthModule } from "@thallesp/nestjs-better-auth";
import { AuthGuard } from "./@infra/guard/auth.guard";
import { RequestIdMiddleware } from "./@infra/middleware/request-id.middleware";
import { AnalyticsModule } from "./analytics/analytics.module";
import { AppHomeModule } from "./app-home/app-home.module";
import { AuthModule } from "./auth/auth.module";
import { auth } from "./auth/better-auth/better-auth.instance";
import { AuthorsModule } from "./authors/authors.module";
import { CarbAnalysisModule } from "./carb-analysis/carb-analysis.module";
import { FoodsModule } from "./foods/foods.module";
import { HealthModule } from "./health/health.module";
import { ImageModule } from "./image/image.module";
import { InstitutionalPublicationsModule } from "./institutional-publications/institutional-publications.module";
import { InvitesModule } from "./invites/invites.module";
import { MeasurementsModule } from "./measurements/measurements.module";
import { NewsletterModule } from "./newsletter/newsletter.module";
import { PostBannerModule } from "./post-banners/post-banner.module";
import { PostsModule } from "./posts/posts.module";
import { RecipesModule } from "./recipes/recipes.module";
import { SocialPublicationsModule } from "./social-publications/social-publications.module";
import { UploadsModule } from "./uploads/uploads.module";
import { UsersModule } from "./users/users.module";
import { ShortLinksModule } from "./short-links/short-links.module";
import { AdvertisementsModule } from "./advertisements/advertisements.module";

@Global()
@Module({
  imports: [
    InvitesModule,
    ConfigModule.forRoot({
      envFilePath: ".env",
      isGlobal: true,
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>("REDIS_HOST") ?? "localhost",
          port: Number(configService.get<string>("REDIS_PORT") ?? 6380),
        },
      }),
    }),
    BetterAuthModule.forRoot({
      auth,
      disableGlobalAuthGuard: true,
      bodyParser: {
        json: { limit: "10mb" },
        urlencoded: { limit: "10mb", extended: true },
        rawBody: true,
      },
    }),
    ImageModule,
    InstitutionalPublicationsModule,
    CarbAnalysisModule,
    AnalyticsModule,
    AppHomeModule,
    AuthorsModule,
    AuthModule,
    SharedModule,
    InfraModule,
    HealthModule,
    UsersModule,
    PostsModule,
    RecipesModule,
    PostBannerModule,
    MeasurementsModule,
    NewsletterModule,
    UploadsModule,
    SocialPublicationsModule,
    FoodsModule,
    ShortLinksModule,
    AdvertisementsModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
