import React from "react";
import { Box, Container, Stack, Tabs, Paper } from "@mui/material";
import Typography from "@mui/material/Typography";
import Tab from "@mui/material/Tab";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Button from "@mui/material/Button";
import TabContext from "@mui/lab/TabContext";
import TabPanel from "@mui/lab/TabPanel";
import HelpIcon from "@mui/icons-material/Help";
import ContactMailIcon from "@mui/icons-material/ContactMail";
import SendIcon from "@mui/icons-material/Send";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";
import GavelIcon from "@mui/icons-material/Gavel";
import "../../../css/help.css";
import { faq } from "../../../lib/data/faq";
import { terms } from "../../../lib/data/terms";

export default function HelpPage() {
  const [value, setValue] = React.useState("1");

  /** HANDLERS **/
  const handleChange = (e: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <div className={"help-page"}>
      <div className="help-page-background">
        <div className="decorative-circle circle-1"></div>
        <div className="decorative-circle circle-2"></div>
        <div className="decorative-circle circle-3"></div>
        <div className="decorative-shape shape-1"></div>
        <div className="decorative-shape shape-2"></div>
      </div>
      <Container className={"help-container"}>
        <Box className={"help-header"}>
          <Typography variant="h3" className={"help-title"}>
            Help Center
          </Typography>
          <Typography variant="body1" className={"help-subtitle"}>
            Find answers to your questions or get in touch with us
          </Typography>
        </Box>
        <TabContext value={value}>
          <Box className={"help-menu"}>
            <Paper elevation={3} className={"tabs-paper"}>
              <Tabs
                value={value}
                onChange={handleChange}
                aria-label="help tabs"
                className={"table_list"}
                variant="fullWidth"
              >
                <Tab
                  icon={<GavelIcon />}
                  iconPosition="start"
                  label="TERMS"
                  value={"1"}
                  className={"help-tab"}
                />
                <Tab
                  icon={<QuestionAnswerIcon />}
                  iconPosition="start"
                  label="FAQ"
                  value={"2"}
                  className={"help-tab"}
                />
                <Tab
                  icon={<ContactMailIcon />}
                  iconPosition="start"
                  label="CONTACT"
                  value={"3"}
                  className={"help-tab"}
                />
              </Tabs>
            </Paper>
          </Box>
          <Stack>
            <Stack className={"help-main-content"}>
              <TabPanel value={"1"}>
                <Paper elevation={4} className={"rules-box"}>
                  <Box className={"rules-header"}>
                    <GavelIcon className={"section-icon"} />
                    <Typography variant="h4" className={"section-title"}>
                      Terms & Conditions
                    </Typography>
                  </Box>
                  <Box className={"rules-frame"}>
                    {terms.map((value, number) => {
                      return (
                        <Box key={number} className={"rule-item"}>
                          <div className={"rule-number"}>{number + 1}</div>
                          <p>{value}</p>
                        </Box>
                      );
                    })}
                  </Box>
                </Paper>
              </TabPanel>
              <TabPanel value={"2"}>
                <Paper elevation={4} className={"faq-container"}>
                  <Box className={"faq-header"}>
                    <QuestionAnswerIcon className={"section-icon"} />
                    <Typography variant="h4" className={"section-title"}>
                      Frequently Asked Questions
                    </Typography>
                  </Box>
                  <Stack className={"accordion-menu"}>
                    {faq.map((value, number) => {
                      return (
                        <Accordion key={number} className={"faq-accordion"}>
                          <AccordionSummary
                            expandIcon={<ExpandMoreIcon className={"expand-icon"} />}
                            aria-controls={`panel${number}-content`}
                            id={`panel${number}-header`}
                            className={"faq-summary"}
                          >
                            <Box className={"faq-question-wrapper"}>
                              <HelpIcon className={"faq-icon"} />
                              <Typography className={"faq-question"}>
                                {value.question}
                              </Typography>
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails className={"faq-details"}>
                            <Typography className={"faq-answer"}>
                              {value.answer}
                            </Typography>
                          </AccordionDetails>
                        </Accordion>
                      );
                    })}
                  </Stack>
                </Paper>
              </TabPanel>
              <TabPanel value={"3"}>
                <Paper elevation={4} className={"admin-letter-box"}>
                  <Stack className={"admin-letter-container"}>
                    <Box className={"admin-letter-frame"}>
                      <Box className={"contact-header"}>
                        <ContactMailIcon className={"contact-icon"} />
                        <Typography variant="h4" className={"contact-title"}>
                          Contact Us!
                        </Typography>
                      </Box>
                      <Typography variant="body1" className={"contact-subtitle"}>
                        Fill out the form below to send us a message. We'll get back to you as soon as possible!
                      </Typography>
                    </Box>
                    <form
                      action={"#"}
                      method={"POST"}
                      className={"admin-letter-frame contact-form"}
                    >
                      <div className={"admin-input-box"}>
                        <label>
                          <span className={"label-icon"}>👤</span>
                          Your name
                        </label>
                        <input
                          type={"text"}
                          name={"memberNick"}
                          placeholder={"Type your name here"}
                        />
                      </div>
                      <div className={"admin-input-box"}>
                        <label>
                          <span className={"label-icon"}>📧</span>
                          Your email
                        </label>
                        <input
                          type={"email"}
                          name={"memberEmail"}
                          placeholder={"Type your email here"}
                        />
                      </div>
                      <div className={"admin-input-box"}>
                        <label>
                          <span className={"label-icon"}>💬</span>
                          Message
                        </label>
                        <textarea
                          name={"memberMsg"}
                          placeholder={"Your message"}
                          rows={6}
                        ></textarea>
                      </div>
                      <Box
                        display={"flex"}
                        justifyContent={"flex-end"}
                        sx={{ mt: "30px" }}
                      >
                        <Button
                          type={"submit"}
                          variant="contained"
                          className={"send-button"}
                          endIcon={<SendIcon />}
                        >
                          Send Message
                        </Button>
                      </Box>
                    </form>
                  </Stack>
                </Paper>
              </TabPanel>
            </Stack>
          </Stack>
        </TabContext>
      </Container>
    </div>
  );
}
