import { Box, Container, Stack, Paper, Chip } from "@mui/material";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import TelegramIcon from "@mui/icons-material/Telegram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EditIcon from "@mui/icons-material/Edit";
import StarIcon from "@mui/icons-material/Star";
import { Settings } from "./Settings";
import "../../../css/userPage.css";
import { useHistory } from "react-router-dom";
import { useGlobals } from "../../hooks/useGlobals";
import { serverApi, normalizeMemberImagePath } from "../../../lib/config";
import { memberType } from "../../../lib/enums/member.enum";

export default function UserPage() {
  const history = useHistory();
  const { authMember } = useGlobals();

  if (!authMember) history.push("/");
  return (
    <div className={"user-page"}>
      <div className="user-page-background">
        <div className="decorative-circle circle-1"></div>
        <div className="decorative-circle circle-2"></div>
        <div className="decorative-circle circle-3"></div>
      </div>
      <Container>
        <Stack className={"my-page-frame"}>
          <Stack className={"my-page-left"}>
            <Box display={"flex"} flexDirection={"column"}>
              <Box className={"menu-name-wrapper"}>
                <EditIcon className="menu-icon" />
                <Box className={"menu-name"}>Modify Member Details</Box>
                <div className="menu-title-decoration"></div>
              </Box>
              <Box className={"menu-content"}>
                <Settings />
              </Box>
            </Box>
          </Stack>

          <Stack className={"my-page-right"}>
            <Paper className={"order-info-box"} elevation={8}>
              <div className="profile-header-decoration"></div>
              <Box
                display={"flex"}
                flexDirection={"column"}
                alignItems={"center"}
              >
                <div className={"order-user-img"}>
                  <div className="avatar-border-decoration"></div>
                  <img
                    src={
                      authMember?.memberImage
                        ? `${serverApi}${normalizeMemberImagePath(authMember.memberImage)}`
                        : "/icons/default-user.svg"
                    }
                    className={"order-user-avatar"}
                  />
                  <div className={"order-user-icon-box"}>
                    <img
                      src={
                        authMember?.memberType === memberType.SHOP
                          ? "/icons/admin.svg"
                          : "/icons/user-badge.svg"
                      }
                    />
                  </div>
                  <div className="avatar-status-indicator"></div>
                </div>
                <div className="user-name-wrapper">
                  <StarIcon className="star-icon" />
                  <span className={"order-user-name"}>
                    {authMember?.memberNick}
                  </span>
                  <StarIcon className="star-icon" />
                </div>
                <Chip
                  label={authMember?.memberType}
                  className="member-type-chip"
                  color="primary"
                />
                <Box className="address-wrapper">
                  <LocationOnIcon className="location-icon" />
                  <span className={"order-user-prof address-text"}>
                    {authMember?.memberAdress
                      ? authMember.memberAdress
                      : "no address"}
                  </span>
                </Box>
              </Box>
              <Box className={"user-media-box"}>
                <div className="media-icon-wrapper">
                  <FacebookIcon className="media-icon" />
                </div>
                <div className="media-icon-wrapper">
                  <InstagramIcon className="media-icon" />
                </div>
                <div className="media-icon-wrapper">
                  <TelegramIcon className="media-icon" />
                </div>
                <div className="media-icon-wrapper">
                  <YouTubeIcon className="media-icon" />
                </div>
              </Box>
              <div className="desc-divider"></div>
              <p className={"user-desc"}>
                {authMember?.memberDesc
                  ? authMember.memberDesc
                  : "no description"}
              </p>
            </Paper>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
