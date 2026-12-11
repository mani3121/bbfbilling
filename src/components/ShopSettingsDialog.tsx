import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { ShopSettings } from '../types/billing';

interface ShopSettingsDialogProps {
  open: boolean;
  settings: ShopSettings;
  onClose: () => void;
  onSave: (updated: ShopSettings) => void;
}

export function ShopSettingsDialog({
  open,
  settings,
  onClose,
  onSave,
}: ShopSettingsDialogProps) {
  const [draft, setDraft] = useState<ShopSettings>(settings);

  useEffect(() => {
    if (open) {
      setDraft(settings);
    }
  }, [open, settings]);

  const handleSave = () => {
    onSave({
      ...draft,
      shopName: draft.shopName.trim() || 'My Shop',
      upiId: draft.upiId.trim() || 'shop@upi',
      primaryShareLabel: draft.primaryShareLabel.trim() || 'Primary Share',
      secondaryShareLabel: draft.secondaryShareLabel.trim() || 'Secondary Share',
    });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>Shop & Daily Share Settings</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.25} sx={{ pt: 0.5 }}>
          <TextField
            label="Shop Name"
            value={draft.shopName}
            onChange={(e) => setDraft({ ...draft, shopName: e.target.value })}
            fullWidth
            size="small"
          />
          <TextField
            label="Shop Tagline / Receipt Subtitle"
            value={draft.shopTagline}
            onChange={(e) => setDraft({ ...draft, shopTagline: e.target.value })}
            fullWidth
            size="small"
          />
          <TextField
            label="Shop UPI ID"
            value={draft.upiId}
            onChange={(e) => setDraft({ ...draft, upiId: e.target.value })}
            helperText="Shown on UPI checkout and printed receipts"
            fullWidth
            size="small"
          />

          <Box sx={{ p: 2, borderRadius: 3, bgcolor: '#F4F7F6', border: '1px solid #DCE4E1' }}>
            <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
              Daily Share Split Configuration
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
              <TextField
                label="Primary Share Label"
                value={draft.primaryShareLabel}
                onChange={(e) => setDraft({ ...draft, primaryShareLabel: e.target.value })}
                size="small"
                fullWidth
              />
              <TextField
                label="Secondary Share Label"
                value={draft.secondaryShareLabel}
                onChange={(e) => setDraft({ ...draft, secondaryShareLabel: e.target.value })}
                size="small"
                fullWidth
              />
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              {draft.primaryShareLabel}: <strong>{draft.primarySharePercent}%</strong> •{' '}
              {draft.secondaryShareLabel}: <strong>{100 - draft.primarySharePercent}%</strong>
            </Typography>
            <Slider
              value={draft.primarySharePercent}
              min={0}
              max={100}
              step={5}
              onChange={(_, val) =>
                setDraft({ ...draft, primarySharePercent: Array.isArray(val) ? val[0] : val })
              }
              valueLabelDisplay="auto"
            />
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button onClick={handleSave} variant="contained">
          Save Settings
        </Button>
      </DialogActions>
    </Dialog>
  );
}
