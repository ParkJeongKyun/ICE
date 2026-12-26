'use client';

import React from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styled from 'styled-components';

export interface Props {
  defaultText: string;
}

/** 페이지의 제목(h1)은 하나만 있도록, 글 안의 제목은 한 단계 아래로 (모양은 class로) */
const components: Components = {
  // 좁은 화면에서는 표만 옆으로 넘겨 봄
  table: ({ node: _, ...props }) => (
    <div className="table">
      <table {...props} />
    </div>
  ),
  h1: ({ node: _, ...props }) => <h2 className="title" {...props} />,
  h2: ({ node: _, ...props }) => <h3 className="section" {...props} />,
  h3: ({ node: _, ...props }) => <h4 {...props} />,
  a: ({ node: _, children, ...props }) => (
    <a target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  ),
  // 대체 글은 마크다운의 ![대체 글](주소)에서 옴 (없으면 꾸밈 그림으로 빈 글)
  img: ({ node: _, alt = '', ...props }) => (
    <img alt={alt} loading="lazy" {...props} />
  ),
};

const ICEMarkDown: React.FC<Props> = ({ defaultText }) => {
  return (
    <MarkdownContainer>
      <MarkDownDiv>
        <Markdown remarkPlugins={[remarkGfm]} components={components}>
          {defaultText}
        </Markdown>
      </MarkDownDiv>
    </MarkdownContainer>
  );
};

export default ICEMarkDown;

// 메인 컨테이너
const MarkdownContainer = styled.div`
  position: relative; /* floating button 기준 */
  display: flex;
  flex-direction: column;
  overflow-y: hidden;
  text-align: left;
  height: 100%;
`;

// 마크다운 컨테이너
const MarkDownDiv = styled.div`
  overflow-y: auto;
  padding-left: 15px;
  padding-right: 15px;
  padding-bottom: 15px;
  font-size: 0.75rem;
  line-height: 1.5;

  /* Styling for headings */
  .title {
    font-size: 1.125rem;
    border-bottom: 1.5px solid var(--main-line-color);
  }

  .section {
    font-size: 1rem;
    border-bottom: 1.5px solid var(--main-line-color);
  }

  h4 {
    font-size: 0.8rem;
    border-bottom: 1.5px solid var(--main-line-color);
  }

  /* 구분선: 브라우저 기본 (두꺼운 입체 선) 대신 제목 밑줄과 같은 얇은 선 */
  hr {
    border: none;
    border-top: 1px solid var(--main-line-color);
    margin: 10px 0;
  }

  /* Styling for links */
  a {
    color: var(--ice-main-color);
    text-decoration: underline;
  }

  /* Styling for code blocks */
  pre {
    background-color: var(--main-hover-color);
    padding: 5px;
    border-radius: 5px;
    overflow-x: auto;
  }

  /* Styling for lists */
  ul,
  ol {
    padding-left: 20px;
    margin-left: 2px;
    margin-bottom: 5px;
  }

  /* 표 (정보의 엔진·검증 결과) */
  .table {
    margin: 8px 0;
    overflow-x: auto;
  }

  table {
    border-collapse: collapse;
  }

  th,
  td {
    padding: 4px 8px;
    border: 1px solid var(--main-line-color);
    text-align: left;
    word-break: keep-all;
  }

  th {
    background-color: var(--main-hover-color);
    font-weight: 600;
  }

  img {
    max-width: 100%;
    border: 1px solid var(--main-line-color);
  }
`;
