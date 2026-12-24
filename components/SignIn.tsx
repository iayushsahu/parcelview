"use client";
import { SignInButton } from "@clerk/nextjs";
import { Brand, Icon } from "./Icons";

export function SignIn() {
  return (
    <div className="grid min-h-svh grid-cols-1 gap-2.5 bg-[#fbfcf9] p-2.5 md:grid-cols-2 md:gap-5 md:p-5">
      <section className="flex flex-col p-[22px] md:min-h-[calc(100svh-40px)] md:p-[clamp(22px,3.3vw,62px)]">
        <Brand />
        <div className="my-auto max-w-[620px] py-[55px] [&_h1]:my-6 [&_h1]:text-[clamp(48px,5.5vw,96px)] [&_h1]:leading-[1.02] [&_h1]:font-[680] [&_h1]:tracking-[-.075em] [&_p]:max-w-[490px] [&_p]:text-[clamp(17px,1.4vw,23px)] [&_p]:leading-[1.55]">
          <div className="flex items-center gap-2.5 text-[11px] font-[750] tracking-[.16em] text-teal">
            <span className="h-0.5 w-[27px] bg-[#28a48e]" /> ORDER WORKSPACE
          </div>
          <h1>
            Every order.
            <br />
            One clear view<span className="text-[#24a38f]">.</span>
          </h1>
          <p>
            Manage uploads, track deliveries and explore your order performance
            in one focused workspace.
          </p>
          <SignInButton mode="modal" withSignUp={false} forceRedirectUrl="/dashboard">
            <button className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-transparent px-[17px] py-[11px] text-sm font-[650] whitespace-nowrap transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 bg-teal text-white shadow-[0_3px_8px_#137e7220] hover:bg-teal-dark mt-[34px] gap-5 rounded-xl px-[22px] py-4 text-base">
              Sign in to workspace <Icon name="arrow" size={19} />
            </button>
          </SignInButton>
          <div className="mt-7 flex items-center gap-2.5 text-[13px] text-muted">
            <span className="grid size-[31px] place-items-center rounded-full bg-soft text-teal">
              <Icon name="layers" size={17} />
            </span>{" "}
            Your operations, beautifully organized.
          </div>
        </div>
        <div className="flex justify-between gap-[15px] border-t border-line pt-[18px] text-xs text-muted max-md:[&_span]:hidden">
          Parcelview Workspace <span>Order operations platform</span>
        </div>
      </section>
      <section
        className="relative isolate flex min-h-[370px] items-center justify-center overflow-hidden rounded-[26px] bg-[radial-gradient(ellipse_at_75%_15%,#337d70_0%,transparent_48%),linear-gradient(145deg,#173e3b,#102e30_60%,#0b2929)] text-[#f0f9f5] md:min-h-[580px] before:absolute before:inset-0 before:-z-10 before:content-[''] before:bg-[linear-gradient(#b9e9da0c_1px,transparent_1px),linear-gradient(90deg,#b9e9da0c_1px,transparent_1px)] before:bg-[size:42px_42px] before:[mask-image:linear-gradient(black,transparent_85%)]"
        aria-label="Illustration of order analytics"
      >
        <div className="absolute -z-10 rounded-full border border-[#a6e6d32b] -top-[380px] -right-[350px] size-[760px] shadow-[0_0_0_35px_#b4f1dd08,0_0_0_75px_#b4f1dd08,0_0_0_120px_#b4f1dd08]" />
        <div className="absolute -z-10 rounded-full border border-[#a6e6d32b] -bottom-[300px] -left-[200px] size-[470px] shadow-[0_0_0_38px_#b4f1dd0a,0_0_0_75px_#b4f1dd0a]" />
        <div className="w-[min(76%,520px)] -rotate-3 rounded-[22px] border border-[#a9d6c943] bg-[linear-gradient(145deg,#355d56dd,#193d3cdd)] p-[clamp(20px,2.3vw,38px)] shadow-[0_30px_70px_#061d2370,inset_0_1px_#e5fff21c]">
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-[#b4d8cc]">
            <span className="size-2 rounded-full bg-[#77e7bc] shadow-[0_0_12px_#77e7bc]" />{" "}
            WORKSPACE OVERVIEW{" "}
            <span className="ml-auto tracking-[3px]">•••</span>
          </div>
          <div className="mt-7 text-[clamp(23px,2.5vw,40px)] font-[650] tracking-[-.055em]">
            Order performance
          </div>
          <div className="mt-[5px] text-[13px] text-[#adc8bf]">
            A live view of your operations
          </div>
          <div className="mt-[25px] rounded-[14px] border border-[#a9d6c92b] bg-[#153635a6] px-[14px] pt-[18px] pb-3 [&_svg]:mt-3 [&_svg]:w-full">
            <div className="flex justify-between text-[13px] font-semibold text-[#d3e8df] [&_span]:text-[#83e4c5]">
              Order activity <span>↗</span>
            </div>
            <svg
              viewBox="0 0 360 155"
              role="img"
              aria-label="Illustrative rising order activity chart"
            >
              <defs>
                <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="#69e4d2" stopOpacity=".36" />
                  <stop offset="1" stopColor="#69e4d2" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[25, 60, 95, 130].map((y) => (
                <path
                  key={y}
                  d={`M0 ${y}H360`}
                  stroke="#527077"
                  strokeOpacity=".4"
                  strokeDasharray="3 5"
                />
              ))}
              <path
                d="M0 125 C24 125 29 104 51 109 S80 121 99 94 S130 93 148 79 S174 91 195 66 S225 79 248 49 S277 63 297 38 S328 41 360 13 L360 155 L0 155Z"
                fill="url(#area)"
              />
              <path
                d="M0 125 C24 125 29 104 51 109 S80 121 99 94 S130 93 148 79 S174 91 195 66 S225 79 248 49 S277 63 297 38 S328 41 360 13"
                stroke="#70e4ce"
                strokeWidth="3"
                fill="none"
              />
              <circle
                cx="248"
                cy="49"
                r="5"
                fill="#8cf1dc"
                stroke="#24464a"
                strokeWidth="3"
              />
            </svg>
            <div className="flex justify-between text-[10px] text-[#a0beb4]">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun</span>
            </div>
          </div>
        </div>
        <div className="absolute right-[8%] bottom-[13%] flex rotate-[3deg] items-center gap-[11px] rounded-[15px] bg-[#effaf3] px-[19px] py-[14px] text-[#1c4038] shadow-[0_18px_45px_#071f2466] md:bottom-[23%] [&_strong]:block [&_small]:mt-[3px] [&_small]:block [&_small]:text-[#637b71]">
          <span className="grid size-9 place-items-center rounded-[11px] bg-[#d3efe0] text-[#147b59]">
            <Icon name="check" size={21} />
          </span>
          <div>
            <strong>Delivery insights</strong>
            <small>Track every status</small>
          </div>
        </div>
        <div className="absolute right-8 bottom-[30px] left-8 flex justify-between text-[10px] font-semibold tracking-[.13em] text-[#a5c8bb] max-sm:hidden">
          <span>01 / 03</span>
          <span>OPERATIONS INTELLIGENCE</span>
        </div>
      </section>
    </div>
  );
}
