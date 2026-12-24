import { useState, type FormEvent } from "react";
import { submitRSVP, validateRSVP } from "../../services/rsvpService";
import type { RSVPData, WeddingConfig } from "../../types/wedding";
import { SectionHeading } from "../ui/SectionHeading";
import {
  Box,
  Button,
  FormControlLabel,
  FormHelperText,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";

interface RSVPProps {
  wedding: WeddingConfig;
}

type Status = "idle" | "success" | "error";

function isValidationMessage(message: string): boolean {
  return /please |already submitted|not configured/i.test(message);
}

export function RSVP({ wedding }: RSVPProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [attendance, setAttendance] = useState<RSVPData["attendance"] | "">("");
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");

  if (!wedding.rsvp.enabled) return null;

  const showGuestCount = wedding.rsvp.allowAdditionalGuests && attendance === "accepts";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const data: RSVPData = {
      fullName,
      email,
      attendance: attendance || "declines",
      numberOfGuests: showGuestCount ? numberOfGuests : 1,
      message,
    };

    if (!attendance) {
      setStatus("error");
      setFeedback("Please tell us whether you will be attending.");
      return;
    }

    const invalid = validateRSVP(wedding, data);
    if (invalid) {
      setStatus("error");
      setFeedback(invalid);
      return;
    }

    setIsSubmitting(true);
    setStatus("idle");
    const result = await submitRSVP(wedding, data);
    setIsSubmitting(false);
    setStatus(result.success ? "success" : "error");
    setFeedback(result.message);
  };

  if (status === "success") {
    return (
      <section id="rsvp" className="scroll-mt-24 px-4 py-20 text-center">
        <SectionHeading title="Thank you!" />
        <p className="mx-auto max-w-md font-heading text-xl text-ink/80">Your RSVP has been received.</p>
        <p className="mt-4 text-sm text-ink/70">We can't wait to celebrate with you!</p>
      </section>
    );
  }

  return (
    <section id="rsvp" className="scroll-mt-24 px-4 py-20">
      <SectionHeading eyebrow="Kindly reply" title="RSVP" titleShadow />
      <Box component="form" onSubmit={onSubmit} className="mx-auto max-w-md" noValidate>
        <Box sx={{ mb: 3 }}>
          <TextField
            id="rsvp-name"
            name="fullName"
            label="Full Name"
            autoComplete="name"
            required
            fullWidth
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&:hover fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'var(--color-ink)',
              },
              '& .MuiInputBase-input': {
                color: 'var(--color-ink)',
              },
            }}
          />
        </Box>
        <Box sx={{ mb: 3 }}>
          <TextField
            id="rsvp-email"
            name="email"
            label="Email Address"
            type="email"
            autoComplete="email"
            required
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&:hover fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'var(--color-ink)',
              },
              '& .MuiInputBase-input': {
                color: 'var(--color-ink)',
              },
            }}
          />
        </Box>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" className="mb-3 text-xs uppercase tracking-[0.18em] text-white">
            Will you be attending? *
          </Typography>
          <RadioGroup
            name="attendance"
            value={attendance}
            onChange={(e) => setAttendance(e.target.value as RSVPData["attendance"])}
          >
            <FormControlLabel
              value="accepts"
              control={<Radio sx={{ color: 'white' }} />}
              label="Joyfully Accepts"
              sx={{ color: 'white' }}
            />
            <FormControlLabel
              value="declines"
              control={<Radio sx={{ color: 'white' }} />}
              label="Regretfully Declines"
              sx={{ color: 'white' }}
            />
          </RadioGroup>
        </Box>
        {showGuestCount ? (
          <Box sx={{ mb: 3 }}>
            <TextField
              id="rsvp-guests"
              name="numberOfGuests"
              label="Number of Guests"
              type="number"
              fullWidth
              value={numberOfGuests}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value >= 1 && value <= wedding.rsvp.maxGuests) {
                  setNumberOfGuests(value);
                }
              }}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'var(--color-kashmir-blue)',
                  },
                  '&:hover fieldset': {
                    borderColor: 'var(--color-kashmir-blue)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'var(--color-kashmir-blue)',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: 'var(--color-ink)',
                },
                '& .MuiInputBase-input': {
                  color: 'var(--color-ink)',
                },
              }}
            />
          </Box>
        ) : null}
        <Box sx={{ mb: 3 }}>
          <TextField
            id="rsvp-message"
            name="message"
            label="Message"
            multiline
            rows={3}
            fullWidth
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&:hover fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
                '&.Mui-focused fieldset': {
                  borderColor: 'var(--color-kashmir-blue)',
                },
              },
              '& .MuiInputLabel-root': {
                color: 'var(--color-ink)',
              },
              '& .MuiInputBase-input': {
                color: 'var(--color-ink)',
              },
            }}
          />
        </Box>
        {status === "error" && feedback ? (
          <FormHelperText error>
            {isValidationMessage(feedback) ? feedback : "Something went wrong. Please try again."}
          </FormHelperText>
        ) : null}
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting}
          fullWidth
          sx={{
            backgroundColor: 'var(--color-kashmir-blue)',
            color: 'var(--color-white)',
            '&:hover': {
              backgroundColor: 'var(--color-kashmir-blue)',
            },
            '&:disabled': {
              backgroundColor: 'var(--color-muted)',
            },
          }}
        >
          {isSubmitting ? "Submitting..." : "Confirm RSVP"}
        </Button>
      </Box>
    </section>
  );
}
