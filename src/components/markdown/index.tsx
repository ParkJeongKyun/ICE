'use client';

import React from 'react';
import Markdown from 'react-markdown';
import styled from 'styled-components';

export interface Props {
  defaultText: string;
}

const ICEMarkDown: React.FC<Props> = ({ defaultText }) => {
  // 이미지 태그 커스텀 랜더링 (react-markdown v7+ 호환)
  const ImageRenderer: React.FC<React.ComponentProps<'img'>> = (props) => {
    // 대체 글은 마크다운의 ![대체 글](주소)에서 옴 (없으면 꾸밈 그림으로 빈 글)
    return <img {...props} alt={props.alt ?? ''} />;
  };

  // 링크 태그 커스텀 랜더링 (react-markdown v7+ 호환)
  const LinkRenderer: React.FC<React.ComponentProps<'a'>> = (props) => {
    const { href, children, ...rest } = props;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  };

  // 커스텀 컴포넌트
  const components = {
    a: LinkRenderer,
    img: ImageRenderer,
  };

  return (
    <MarkdownContainer>
      <MarkDownDiv>
        <Markdown components={components}>{defaultText}</Markdown>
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
export const MarkDownDiv = styled.div`
  overflow-y: auto;
  padding-left: 15px;
  padding-right: 15px;
  padding-bottom: 15px;
  font-size: 0.75rem;
  line-height: 1.5;

  /* Styling for headings */
  h1 {
    font-size: 1.125rem;
    border-bottom: 1.5px solid var(--main-line-color);
  }

  h2 {
    font-size: 1rem;
    border-bottom: 1.5px solid var(--main-line-color);
  }

  h3 {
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

  img {
    max-width: 100%;
    border: 1px solid var(--main-line-color);
  }
`;
