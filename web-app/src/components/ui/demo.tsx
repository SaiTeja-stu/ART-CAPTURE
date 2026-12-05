'use client';

import { FlowButton } from "./flow-button";

export function FlowButtonDemo() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#070707] p-8 gap-4">
      <FlowButton text="Book a Session" variant="gold" />
      <FlowButton text="Explore Showcase" variant="light" />
    </div>
  );
}

export default { FlowButtonDemo };
