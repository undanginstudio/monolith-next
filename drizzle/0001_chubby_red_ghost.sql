CREATE TABLE "invitation_details" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invitation_id" uuid NOT NULL,
	"groom_name" varchar(255),
	"groom_nickname" varchar(255),
	"groom_father" varchar(255),
	"groom_mother" varchar(255),
	"groom_instagram" varchar(255),
	"bride_name" varchar(255),
	"bride_nickname" varchar(255),
	"bride_father" varchar(255),
	"bride_mother" varchar(255),
	"bride_instagram" varchar(255),
	"host_name" varchar(255),
	"child_name" varchar(255),
	"bank_name" varchar(100),
	"bank_account_number" varchar(100),
	"bank_account_holder" varchar(255),
	"love_story_json" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invitation_details_invitation_id_unique" UNIQUE("invitation_id")
);
--> statement-breakpoint
ALTER TABLE "invitation_details" ADD CONSTRAINT "invitation_details_invitation_id_invitations_id_fk" FOREIGN KEY ("invitation_id") REFERENCES "public"."invitations"("id") ON DELETE cascade ON UPDATE no action;