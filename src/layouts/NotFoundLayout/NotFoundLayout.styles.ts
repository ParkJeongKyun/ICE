import styled from 'styled-components';

export const PageContent = styled.main`
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

export const PageInner = styled.div`
  width: 100%;
  max-width: 500px;
  text-align: center;
`;

export const ErrorCode = styled.div`
  font-size: 6rem;
  font-weight: 800;
  color: var(--ice-main-color);
  line-height: 1;
  margin-bottom: 0.5rem;
  letter-spacing: -0.05em;
`;

export const ErrorTitle = styled.h1`
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--main-color);
  margin: 0 0 0.5rem;
`;

export const ErrorDesc = styled.p`
  color: var(--main-color-reverse);
  margin: 0 0 1.25rem;
  line-height: 1.6;
  font-size: 0.95rem;
`;

export const ErrorActions = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 0.75rem;
`;

export const BtnPrimary = styled.button`
  appearance: none;
  border: none;
  background: var(--ice-main-color);
  color: var(--main-bg-color);
  padding: 10px 24px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: filter 0.15s;

  &:hover {
    filter: brightness(1.12);
  }
`;

export const ReportIssueLink = styled.a`
  display: inline-block;
  margin-top: 4px;
  color: var(--main-color);
  opacity: 0.65;
  font-size: 0.88rem;
  text-decoration: underline;
  transition: opacity 0.15s;

  &:hover {
    opacity: 1;
  }
`;
