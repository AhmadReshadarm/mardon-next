import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { AnimatePresence, motion } from 'framer-motion';
import { devices } from 'components/store/lib/Devices';
import { loadCities } from 'common/helpers/cities.helper';
import {
  DownloadFormat,
  formatPhoneForInput,
  getStoredLead,
  storeLead,
} from 'common/helpers/downloadLead.helper';

type Props = {
  open: boolean;
  format: DownloadFormat | null;
  submitting?: boolean;
  loadingProgress?: number;
  loadingData?: boolean;
  onClose: () => void;
  onSubmit: (lead: { phone: string; city: string }) => Promise<void>;
};

export default function DownloadLeadModal({
  open,
  format,
  submitting = false,
  loadingData,
  loadingProgress,
  onClose,
  onSubmit,
}: Props) {
  const [phone, setPhone] = useState('+7 ');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [cities, setCities] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hydrate from session + load cities on open
  useEffect(() => {
    if (!open) return;
    const stored = getStoredLead();
    if (stored) {
      setPhone(formatPhoneForInput(stored.phone));
      setCityQuery(stored.city);
      setSelectedCity(stored.city);
    }
    loadCities().then(setCities);
    setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  // Reset error when fields change
  useEffect(() => {
    setError(null);
  }, [phone, cityQuery]);

  // Filter city suggestions
  useEffect(() => {
    if (!cityQuery || selectedCity === cityQuery) {
      setSuggestions([]);
      return;
    }
    const q = cityQuery.trim().toLowerCase();
    if (!q) {
      setSuggestions([]);
      return;
    }
    setSuggestions(
      cities.filter((c) => c.toLowerCase().startsWith(q)).slice(0, 8),
    );
    setActiveSuggestion(0);
  }, [cityQuery, cities, selectedCity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 11) {
      setError('Введите корректный номер телефона');
      return;
    }
    if (!selectedCity) {
      setError('Выберите город из списка');
      return;
    }

    try {
      storeLead(phone, selectedCity);
      await onSubmit({ phone, city: selectedCity });
    } catch (err: any) {
      setError(err?.message ?? 'Не удалось сохранить данные');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <Overlay
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <Modal
            as={motion.form}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
          >
            <CloseButton type="button" onClick={onClose} aria-label="Закрыть">
              ✕
            </CloseButton>

            <Title>Получите прайс-лист</Title>
            <SubTitle>
              Введите телефон и город — файл начнёт скачиваться автоматически.
            </SubTitle>

            <Field>
              <label>Телефон</label>
              <input
                ref={inputRef}
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(formatPhoneForInput(e.target.value))}
                placeholder="+7 (___) ___-__-__"
                autoComplete="tel"
              />
            </Field>

            <Field>
              <label>Город</label>
              <CityBox>
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setSelectedCity(null);
                  }}
                  onKeyDown={(e) => {
                    if (!suggestions.length) return;
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveSuggestion((i) =>
                        Math.min(i + 1, suggestions.length - 1),
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveSuggestion((i) => Math.max(i - 1, 0));
                    } else if (e.key === 'Enter' && suggestions.length) {
                      e.preventDefault();
                      const pick = suggestions[activeSuggestion];
                      setSelectedCity(pick);
                      setCityQuery(pick);
                      setSuggestions([]);
                    }
                  }}
                  placeholder="Начните вводить название"
                  autoComplete="off"
                />
                {suggestions.length > 0 && (
                  <Suggestions>
                    {suggestions.map((c, i) => (
                      <li
                        key={c}
                        className={i === activeSuggestion ? 'active' : ''}
                        onMouseEnter={() => setActiveSuggestion(i)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSelectedCity(c);
                          setCityQuery(c);
                          setSuggestions([]);
                        }}
                      >
                        {c}
                      </li>
                    ))}
                  </Suggestions>
                )}
              </CityBox>
            </Field>

            {error && <ErrorText>{error}</ErrorText>}

            <Submit type="submit" disabled={submitting || loadingData}>
              {submitting || loadingData
                ? `Загрузка ${loadingProgress}%`
                : 'Скачать файл'}
            </Submit>

            <Disclaimer>
              Нажимая «Скачать файл», вы соглашаетесь на обработку персональных
              данных.
            </Disclaimer>
          </Modal>
        </Overlay>
      )}
    </AnimatePresence>
  );
}

// ----------------------------- styles -----------------------------

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const Modal = styled.form`
  width: 100%;
  max-width: 440px;
  background: #fff;
  border-radius: 22px;
  padding: 32px 28px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);

  @media ${devices.mobileL} {
    padding: 26px 20px 20px;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #f4f4f4;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  &:hover {
    background: #ececec;
  }
`;

const Title = styled.h2`
  font-size: 1.4rem;
  font-weight: 600;
  margin: 0;
  font-family: var(--font-Jost);
`;

const SubTitle = styled.p`
  margin: -6px 0 6px;
  font-size: 0.9rem;
  color: #666;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  label {
    font-size: 0.85rem;
    font-weight: 500;
    color: #333;
  }
  input {
    width: 100%;
    padding: 12px 14px;
    font-size: 1rem;
    border: 1px solid #dcdcdc;
    border-radius: 12px;
    outline: none;
    transition: 120ms;
    &:focus {
      border-color: #000;
    }
  }
`;

const CityBox = styled.div`
  position: relative;
`;

const Suggestions = styled.ul`
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  max-height: 220px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e5e5e5;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  z-index: 10;
  padding: 4px 0;
  li {
    padding: 10px 14px;
    cursor: pointer;
    font-size: 0.95rem;
    &.active,
    &:hover {
      background: #f4f4f4;
    }
  }
`;

const ErrorText = styled.div`
  color: #c53030;
  font-size: 0.85rem;
  margin-top: -4px;
`;

const Submit = styled.button`
  margin-top: 6px;
  padding: 14px 20px;
  border-radius: 30px;
  background: #000;
  color: #fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: 200ms;
  &:hover:not(:disabled) {
    transform: scale(1.02);
  }
  &:active:not(:disabled) {
    transform: scale(1);
  }
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Disclaimer = styled.p`
  margin: 0;
  font-size: 0.72rem;
  color: #888;
  text-align: center;
`;
