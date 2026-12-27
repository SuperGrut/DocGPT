import { AuthService } from "@docgpt/backend/services/auth/auth.service";
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import { Response, Request } from "express";
import { RealIP } from "nestjs-real-ip";
import { UserAgent } from "@docgpt/nestjs-libraries/user/user.agent.decorator";
import { CreateOrgUserDto } from "@docgpt/nestjs-libraries/dtos/auth/create.org.user.dtos";
import { UsersService } from "@docgpt/nestjs-libraries/database/prisma/users/users.service";
import { makeSecureId } from "@docgpt/nestjs-libraries/services/make.secure.id";
import { getCookieUrlFromDomain } from "@docgpt/helpers/subdomain/subdomain.management";
import { AuthService as AuthChecker } from "@docgpt/helpers/auth/auth.service";
import { ForgotReturnPasswordDto} from "@docgpt/nestjs-libraries/dtos/auth/forgot.return.password.dto"
import { ResendActivationDto } from "@docgpt/nestjs-libraries/dtos/auth/resend.activation.dto";
import dayjs from "dayjs";

@Controller("auth")
export class AuthController {
  constructor(
    private _authService: AuthService,
    private _usersService: UsersService,
  ) {}

  @Post("/register")
  async register(
    @Req() req: Request,
    @Res({ passthrough: false }) response: Response,
    @Body() body: CreateOrgUserDto, // email, password, company, provider, providerToke, datafast_visitor_id
    @RealIP() ip: string,
    @UserAgent() userAgent: string,
  ) {
    try {
      const getOrgFromCookie = this._authService.getOrgFromCookie(
        req?.cookies?.org,
      );

      const { jwt } = await this._authService.routeAuth(
        body,
        ip,
        userAgent,
        getOrgFromCookie,
      );

      response.cookie("auth", jwt, {
        domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
        ...(!process.env.NOT_SECURED
          ? {
              secure: true,
              httpOnly: true,
              sameSite: "none",
            }
          : {}),
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      });

      // Sentry.metrics.count("new_user", 1);
      response.header("onboarding", "true");
      response.status(200).json({
        register: true,
      });
    } catch (error) {
      response.status(400).send(e.message);
    }
  }

  @Post("/login")
  async login(
    @Req() req: Request,
    @Res({ passthrough: false }) response: Response,
    @Body() body: CreateOrgUserDto,
    @RealIP() ip: string,
    @UserAgent() userAgent: string,
  ) {
    try {
      const getOrgFromCookie = this._authService.getOrgFromCookie(
        req?.cookies?.org,
      );

      const { jwt, addedOrg } = await this._authService.routeAuth(
        body,
        ip,
        userAgent,
        getOrgFromCookie,
      );

      response.cookie("auth", jwt, {
        domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
        ...(!process.env.NOT_SECURED
          ? {
              secure: true,
              httpOnly: true,
              sameSite: "none",
            }
          : {}),
        expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
      });

      if (typeof addedOrg !== "boolean" && addedOrg?.organizationId) {
        response.cookie("showorg", addedOrg.organizationId, {
          domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
          ...(!process.env.NOT_SECURED
            ? {
                secure: true,
                httpOnly: true,
                sameSite: "none",
              }
            : {}),
          expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
        });

        response.header("reload", "true");
        response.status(200).json({
          login: true,
        });
      }
    } catch (e) {
      response.status(400).send(e.message);
    }
  }

  @Post("/forgot")
  async forgot(email: string) {
    const user = await this._usersService.getUserByEmail(email);
    if (!user || user.providerName !== Provider.LOCAL) {
      return false;
    }

    const resetValues = AuthChecker.signJWT({
      id: user.id,
      expires: dayjs().add(20, "minutes").format("YYYY-MM-DD HH:mm:ss"),
    });

    // await this._emailService.sendEmailSync(
    //   user.email,
    //   "Reset your password",
    //   `You have requested to reset your password. <br />Click <a href="${process.env.FRONTEND_URL}/auth/forgot/${resetValues}">here</a> to reset your password<br />The link will expire in 20 minutes`,
    // );
  }

  @Post("/forgot-return")
  async forgotReturn(@Body() body: ForgotReturnPasswordDto) {
    const reset = await this._authService.forgotReturn(body);
    return {
      reset: !!reset,
    };
  }

  @Post("/activate")
  async activate(
    @Body("code") code: string,
    @Body("datafast_visitor_id") datafast_visitor_id: string,
    @Res({ passthrough: false }) response: Response,
  ) {
    const activate = await this._authService.activate(
      code,
      datafast_visitor_id,
    );
    if (!activate) {
      return response.status(200).json({ can: false });
    }

    response.cookie("auth", activate, {
      domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
      ...(!process.env.NOT_SECURED
        ? {
            secure: true,
            httpOnly: true,
            sameSite: "none",
          }
        : {}),
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
    });

    if (process.env.NOT_SECURED) {
      response.header("auth", activate);
    }

    response.header("onboarding", "true");

    return response.status(200).json({ can: true });
  }

  @Post("/resend-activation")
  async resendActivation(@Body() body: ResendActivationDto) {
    try {
      await this._authService.resendActivationEmail(body.email);
      return {
        success: true,
      };
    } catch (e: any) {
      return {
        success: false,
        message: e.message,
      };
    }
  }

  @Get("/oauth/:provider")
  async oauthLink(
    @Param("provider") provider: string,
    @Query() query: any,
    @Res({ passthrough: true }) response: Response,
  ) {
    const state = `login-${makeSecureId(16)}`;
    response.cookie("oauth_state", state, {
      domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
      ...(!process.env.NOT_SECURED
        ? {
            secure: true,
            httpOnly: true,
            sameSite: "none",
          }
        : {}),
      expires: new Date(Date.now() + 1000 * 60 * 10),
    });

    return this._authService.oauthLink(provider, { ...query, state });
  }

  @Post("/oauth/:provider/exists")
  async oauthExists(
    @Req() req: Request,
    @Body("code") code: string,
    @Body("redirect_uri") redirect_uri: string,
    @Body("state") state: string,
    @Param("provider") provider: string,
    @Res({ passthrough: false }) response: Response,
  ) {
    // a cross-site form post can spoof any body field, a json body cannot
    if (!req.headers["content-type"]?.includes("application/json")) {
      return response.status(400).send("Invalid request");
    }

    const { jwt, token } = await this._authService.checkExists(
      provider,
      code,
      redirect_uri,
      state,
      req?.cookies?.oauth_state,
    );

    if (token) {
      return response.json({ token });
    }

    response.cookie("auth", jwt, {
      domain: getCookieUrlFromDomain(process.env.FRONTEND_URL!),
      ...(!process.env.NOT_SECURED
        ? {
            secure: true,
            httpOnly: true,
            sameSite: "none",
          }
        : {}),
      expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
    });

    if (process.env.NOT_SECURED) {
      response.header("auth", jwt);
    }

    response.header("reload", "true");

    response.status(200).json({
      login: true,
    });
  }
}
