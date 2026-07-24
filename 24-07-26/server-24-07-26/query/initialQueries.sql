USE [HFS_Disbursement_Authorization]
GO

/****** Object:  Table [dbo].[Users]    Script Date: 25-06-2026 18:25:50 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[Users](
	[user_id] [nvarchar](200) NOT NULL,
	[full_name] [nvarchar](400) NOT NULL,
	[email] [nvarchar](510) NOT NULL,
	[role] [nvarchar](50) NOT NULL,
	[session_id] [nvarchar](200) NULL,
	[is_active] [bit] NOT NULL,
	[created_at] [datetime2](7) NOT NULL,
	[updated_at] [datetime2](7) NOT NULL,
	[created_by] [nvarchar](200) NULL,
	[updated_by] [nvarchar](200) NULL,
PRIMARY KEY CLUSTERED 
(
	[user_id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_portal_users_email] UNIQUE NONCLUSTERED 
(
	[email] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO

ALTER TABLE [dbo].[Users] ADD  DEFAULT ('User') FOR [role]
GO

ALTER TABLE [dbo].[Users] ADD  CONSTRAINT [DF_portal_users_is_active]  DEFAULT ((1)) FOR [is_active]
GO

ALTER TABLE [dbo].[Users] ADD  CONSTRAINT [DF_portal_users_created_at]  DEFAULT (getdate()) FOR [created_at]
GO

ALTER TABLE [dbo].[Users] ADD  CONSTRAINT [DF_portal_users_updated_at]  DEFAULT (getdate()) FOR [updated_at]
GO

ALTER TABLE [dbo].[Users]  WITH CHECK ADD  CONSTRAINT [CK_portal_users_role] CHECK  (([role]='User' OR [role]='Admin'))
GO

ALTER TABLE [dbo].[Users] CHECK CONSTRAINT [CK_portal_users_role]
GO


/****** Object:  Table [dbo].[daily_manual_pull]    Script Date: 25-06-2026 18:26:42 ******/
SET ANSI_NULLS ON
GO

SET QUOTED_IDENTIFIER ON
GO

CREATE TABLE [dbo].[daily_manual_pull](
	[id] [int] IDENTITY(1,1) NOT NULL,
	[case_id] [nvarchar](200) NOT NULL,
	[Loan_No] [nvarchar](200) NULL,
	[Customer_Name] [nvarchar](max) NULL,
	[Product] [nvarchar](200) NULL,
	[Sub_Product] [nvarchar](200) NULL,
	[Scheme] [nvarchar](200) NULL,
	[Bot_Scheme_Code] [nvarchar](200) NULL,
	[Processing_Stage] [nvarchar](200) NULL,
	[Processing_Sub_Stage] [nvarchar](200) NULL,
	[Processing_Status] [nvarchar](200) NULL,
	[Bot_Status] [nvarchar](200) NULL,
	[BotId_Execution] [nvarchar](200) NULL,
	[Record_Insertion_Date] [datetime] NULL,
	[Record_Completion_Date] [datetime] NULL,
	[To_Mail_Id] [nvarchar](max) NULL,
	[Cc_Mail_ID] [nvarchar](max) NULL,
	[Failure_Reason] [nvarchar](max) NULL,
	[Sub_Scheme] [nvarchar](200) NULL,
	[NumberOfRetry] [nvarchar](50) NULL,
	[unassigned_status] [nvarchar](200) NULL,
	[Remark] [nvarchar](max) NULL,
	[created_by] [nvarchar](40) NULL,
	[created_at] [datetime2](7) NULL,
	[updated_by] [nvarchar](40) NULL,
	[updated_at] [datetime2](7) NULL,
	[isActive] [bit] NULL,
	[user_requested_at] [datetime2](7) NULL,
	[ready_for_unassigned_at] [datetime2](7) NULL,
	[unassigned_at] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO

ALTER TABLE [dbo].[daily_manual_pull] ADD  DEFAULT ((1)) FOR [isActive]
GO

